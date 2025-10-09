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
import { GPSCoordinatesRequestDTO, GPSCoordinatesResponseDTO } from '@/types/global-positioning-system';
import { GPSRequestInterface } from '@/app/api/global-positioning-system';
import { HttpStatusCode } from 'axios';
import { useUI } from '@/hooks/use-ui';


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

const defaultZoomLevel = 4; // Minimum allowed zoom level

// Function to create custom circle icon for markers
const createCircleIcon = (fillColor: string, strokeColor: string, width = 15, height = 15) => {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 16 16">
      <circle cx="8" cy="8" r="6" fill="${fillColor}" stroke="${strokeColor}" stroke-width="2" />
    </svg>
  `;
  return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
};

// Static libraries array to prevent LoadScript reload
const libraries: ('places')[] = ['places'];

export const LocationsGoogleMap: FC<LogisticsFleetMapProps> = ({ locationData = [] }) => {
  const router = useRouter();
  const { showSnackbar } = useUI();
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
  const [currentZoom, setCurrentZoom] = useState<number>(defaultZoomLevel);
  const [isLoadingCoordinates, setIsLoadingCoordinates] = useState<boolean>(false);
  const [coordinatesError, setCoordinatesError] = useState<string | null>(null);
  const [apiLocations, setApiLocations] = useState<LocationData[]>([]);
  const [isClusteringEnabled, setIsClusteringEnabled] = useState<boolean>(false);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Create custom marker icons
  const customMarkerIcon = createCircleIcon('#4285F4', '#FFFFFF', 20, 20);
  const selectedMarkerIcon = createCircleIcon('#d63031', '#FFFFFF', 25, 25);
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
    libraries,
  });
  // Initialize MarkerClusterer if the map has changed
  useEffect(() => {
    if (mapRef.current && !clusterer.current) {
      clusterer.current = new MarkerClusterer({ map: mapRef.current });
    }
  }, [mapRef.current]);

  useEffect(() => {
    if (locationsChecked && isClusteringEnabled) {
      clusterer.current?.clearMarkers();
      clusterer.current?.addMarkers(Object.values(markers));
    } else {
      clusterer.current?.clearMarkers();
    }
  }, [markers, locationsChecked, isClusteringEnabled]);

  // Cleanup debounce timer on component unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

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
      // Don't change zoom level - preserve current zoom
    }, 0);
  }, []);

  useEffect(() => {
    if (selectedLocation && mapRef.current) {
      const { latitude, longitude } = selectedLocation;
      mapRef.current.panTo({ lat: latitude, lng: longitude });
      // Don't change zoom level - preserve current zoom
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

  const toggleClustering = () => {
    setIsClusteringEnabled(prev => !prev);
  };

  /**
   * Maps API location data to existing LocationData interface
   * @param apiLocation - Location from API response
   * @returns LocationData object
   */
  const mapApiLocationToLocationData = (apiLocation: any): LocationData => {
    return {
      id: apiLocation.code || apiLocation.id || `api-${Math.random().toString(36).substr(2, 9)}`,
      latitude: apiLocation.latitude || 0,
      longitude: apiLocation.longitude || 0,
      locationType: apiLocation.type || 'Unknown',
      siteStatus: apiLocation.status || 'Unknown',
      city: apiLocation.city || 'Unknown',
      state: apiLocation.state || 'Unknown',
      region: apiLocation.region || 'Unknown',
    };
  };


  /**
   * Debounced version of callForMarkerPointers to prevent excessive API calls
   * @param bounds - Current map bounds
   * @param incomingSouthernWestBounds - Southwest corner of bounds
   * @param incomingNorthEasterBounds - Northeast corner of bounds
   */
  const debouncedCallForMarkerPointers = useCallback((bounds: google.maps.LatLngBounds
    , incomingSouthernWestBounds: google.maps.LatLng, incomingNorthEasterBounds: google.maps.LatLng) => {
    
    // Clear existing timer
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    // Set new timer
    debounceTimerRef.current = setTimeout(() => {
      callForMarkerPointers(bounds, incomingSouthernWestBounds, incomingNorthEasterBounds);
    }, 1500); // 1.5 second debounce
  }, []);

  /**
   * Fetches coordinates for the current viewport bounds
   * @param bounds - Current map bounds
   * @param incomingSouthernWestBounds - Southwest corner of bounds
   * @param incomingNorthEasterBounds - Northeast corner of bounds
   */
  const callForMarkerPointers = async (bounds: google.maps.LatLngBounds
    , incomingSouthernWestBounds: google.maps.LatLng, incomingNorthEasterBounds: google.maps.LatLng) => {

    // Prevent multiple simultaneous API calls
    if (isLoadingCoordinates) {
      console.log('⏳ API call already in progress, skipping...');
      return;
    }

    try {
      setIsLoadingCoordinates(true);
      setCoordinatesError(null);

      const requestParams = new GPSCoordinatesRequestDTO();
      requestParams.bounds = {
        northEast: { latitude: incomingNorthEasterBounds.lat(), longitude: incomingNorthEasterBounds.lng() },
        southWest: {
          longitude: incomingSouthernWestBounds.lng(),
          latitude: incomingSouthernWestBounds.lat(),
        },
      };
      requestParams.zoomLevel = (currentZoom as unknown as string);
      requestParams.limit = 1000;

      console.log('🔄 Fetching coordinates for viewport...', {
        bounds: bounds.toString(),
        zoomLevel: currentZoom,
      });

      const responseCoordinatesData = await GPSRequestInterface.FetchCoordinatesForViewport(requestParams) as GPSCoordinatesResponseDTO;
      console.log('✅ Coordinates fetched successfully:', responseCoordinatesData);
      const actualCoordinates = responseCoordinatesData.locations;
      console.log('✅ Actual coordinates fetched successfully:', actualCoordinates);

      // Map API locations to LocationData interface and update state
      if (actualCoordinates && Array.isArray(actualCoordinates)) {
        const mappedLocations = actualCoordinates.map(mapApiLocationToLocationData);
        setApiLocations(mappedLocations);
        console.log('✅ Mapped API locations:', mappedLocations);
      } else {
        setApiLocations([]);
        console.log('⚠️ No locations found in API response');
      }

    } catch (error) {
      console.error('❌ Error fetching coordinates for viewport:', error);
      setCoordinatesError(error instanceof Error ? error.message : 'Failed to fetch coordinates');


      // Optional: Show user-friendly error message
      // You might want to show a toast notification or update UI state

      const statusCode = error?.status;
      let errorData = error?.error || error?.message;

      debugger;
      if (error.status == HttpStatusCode.BadRequest) {
        console.log(error);
        let errorMessage = 'Bad Request - Invalid data provided';

        if (errorData?.errors && Array.isArray(errorData.errors)) {
          errorMessage = errorData.errors.join(', ');
        } else if (errorData?.message) {
          errorMessage = errorData.message;
        } else if (typeof errorData === 'string') {
          errorMessage = errorData;
        } else if (typeof errorData?.error === 'string') {
          errorMessage = errorData.error;
        }

        showSnackbar('error', errorMessage);

      } else {
        const errorMessage = errorData?.message || error?.message || 'Unknown error occurred';
        showSnackbar('warning', error?.error);
      }

    } finally {
      setIsLoadingCoordinates(false);
    }
  };
  const onBoundsChanged = useCallback(() => {
    if (!mapRef.current) return;

    // Get current bounds and zoom level
    const bounds = mapRef.current.getBounds();
    const zoom = mapRef.current.getZoom();
    if (!bounds || zoom === undefined) return;

    // Update current zoom state
    setCurrentZoom(zoom);

    const ne = bounds.getNorthEast(); // Top-right corner
    const sw = bounds.getSouthWest(); // Bottom-left corner

    const topLeft = { lat: ne.lat(), lng: sw.lng() };
    const bottomRight = { lat: sw.lat(), lng: ne.lng() };

    // You can add logic here to handle bounds changes
    // For example: update visible markers, fetch new data, etc.
    console.log('Map bounds changed:', bounds.toString());
    console.log('Current zoom level:', zoom);
    console.log('Viewport corners:', { topLeft, bottomRight });

    debouncedCallForMarkerPointers(bounds, sw, ne);

  }, []);

  // Combine existing locationData with API-fetched locations
  const allLocations = [...locationData, ...apiLocations];

  // Filter and group location data based on selected regions, state and location type
  const filteredLocationData = locationsChecked
    ? lastSelectedFilter === 'region' && selectedRegions.length > 0
      ? allLocations.filter(
        (location) =>
          location.region &&
          selectedRegions.includes(location.region) &&
          (!selectedStates.length ||
            (location.state && selectedStates.includes(location.state))) &&
          (!selectedLocationType.length ||
            (location.locationType && selectedLocationType.includes(location.locationType))),
      )
      : lastSelectedFilter === 'state' && selectedStates.length > 0
        ? allLocations.filter(
          (location) =>
            location.state &&
            selectedStates.includes(location.state) &&
            (!selectedRegions.length ||
              (location.region && selectedRegions.includes(location.region))) &&
            (!selectedLocationType.length ||
              (location.locationType && selectedLocationType.includes(location.locationType))),
        )
        : lastSelectedFilter === 'locationType' && selectedLocationType.length > 0
          ? allLocations.filter(
            (location) =>
              location.locationType &&
              selectedLocationType.includes(location.locationType) &&
              (!selectedRegions.length ||
                (location.region && selectedRegions.includes(location.region))) &&
              (!selectedStates.length || (location.state && selectedStates.includes(location.state))),
          )
          : selectedRegions.length > 0 || selectedStates.length > 0 || selectedLocationType.length > 0
            ? allLocations.filter(
              (location) =>
                (selectedRegions.length > 0
                  ? location.region && selectedRegions.includes(location.region)
                  : true) &&
                (selectedStates.length > 0
                  ? location.state && selectedStates.includes(location.state)
                  : true) &&
                (selectedLocationType.length > 0
                  ? location.locationType && selectedLocationType.includes(location.locationType)
                  : true),
            )
            : allLocations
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
        
        {/* Clustering Toggle Button */}
        {/*<Box sx={{ mt: 1, display: 'flex', justifyContent: 'center' }}>*/}
        {/*  <Fab*/}
        {/*    size="small"*/}
        {/*    color={isClusteringEnabled ? "primary" : "default"}*/}
        {/*    onClick={toggleClustering}*/}
        {/*    sx={{ */}
        {/*      minHeight: '40px',*/}
        {/*      minWidth: '40px',*/}
        {/*      fontSize: '12px',*/}
        {/*      fontWeight: 'bold'*/}
        {/*    }}*/}
        {/*  >*/}
        {/*    {isClusteringEnabled ? 'C' : 'NC'}*/}
        {/*  </Fab>*/}
        {/*  <Typography */}
        {/*    variant="caption" */}
        {/*    sx={{ */}
        {/*      ml: 1, */}
        {/*      alignSelf: 'center',*/}
        {/*      fontSize: '10px',*/}
        {/*      color: isClusteringEnabled ? 'primary.main' : 'text.secondary'*/}
        {/*    }}*/}
        {/*  >*/}
        {/*    {isClusteringEnabled ? 'Clustering ON' : 'Clustering OFF'}*/}
        {/*  </Typography>*/}
        {/*</Box>*/}
      </Box>

       <GoogleMap
         mapContainerStyle={mapContainerStyle}
         center={defaultCenter}
         zoom={defaultZoomLevel}
         onLoad={(map) => {
           mapRef.current = map;
         }}

         onZoomChanged={onBoundsChanged}
         onBoundsChanged={onBoundsChanged}
         options={{
           mapTypeControl: true,
           minZoom: 4,
           maxZoom: 20,
           mapTypeControlOptions: {
             position: google.maps.ControlPosition.TOP_RIGHT,
           },
         }}
       >
        {filteredLocationData.map((location) => (
          <Marker
            key={location.id}
            position={{ lat: location.latitude, lng: location.longitude }}
            icon={{
              url: selectedLocation?.id === location.id ? selectedMarkerIcon : customMarkerIcon,
              scaledSize: new google.maps.Size(selectedLocation?.id === location.id ? 25 : 20, selectedLocation?.id === location.id ? 25 : 20),
              anchor: new google.maps.Point(selectedLocation?.id === location.id ? 12.5 : 10, selectedLocation?.id === location.id ? 12.5 : 10)
            }}
            onLoad={(marker) => setMarkerRef(marker, location.id)}
            onUnmount={() => setMarkerRef(null, location.id)}
            onClick={(ev) => handleClick(ev, location)}
            onMouseOver={() => handleMarkerHover(location)}
            onMouseOut={handleMarkerOut}
          />
        ))}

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
                <span style={boldTextStyle}>Status:</span> {selectedLocation.siteStatus}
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
              <p style={paragraphStyle}>
                <span style={boldTextStyle}>Coordinates:</span> {selectedLocation.latitude?.toFixed(6)}, {selectedLocation.longitude?.toFixed(6)}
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
                  <strong>Status:</strong> {MarkerDetaildrawerContent.siteStatus}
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
                  <strong>Latitude:</strong> {MarkerDetaildrawerContent.latitude?.toFixed(6)}
                </Typography>
                <Typography>
                  <strong>Longitude:</strong> {MarkerDetaildrawerContent.longitude?.toFixed(6)}
                </Typography>
              </Stack>
            </>
          )}
        </MarkerDetailDrawer>
      </GoogleMap>
    </>
  );
};



