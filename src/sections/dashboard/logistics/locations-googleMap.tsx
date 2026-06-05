import React, { FC, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import { googleMapConfig } from 'src/config';
import { GoogleMap, Marker, useLoadScript, InfoWindow } from '@react-google-maps/api';
import { MarkerClusterer } from '@googlemaps/markerclusterer';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faLocationDot, faBuilding, faMapPin, faUser, faCircleInfo } from '@fortawesome/pro-solid-svg-icons';
import { GPSCluster, GPSCoordinatesRequestDTO, GPSCoordinatesResponseDTO } from '@/types/global-positioning-system';
import { GPSRequestInterface } from '@/app/api/global-positioning-system';
import { HttpStatusCode } from 'axios';
import { useUI } from '@/hooks/use-ui';
import { PlacesAutocomplete } from '@/sections/dashboard/logistics/places-Autocomplete-location-maps';
import { faXmark } from '@fortawesome/pro-light-svg-icons';

/**
 * Module: Dashboard/Logistics/LocationsGoogleMap
 * Renders the logistics map viewport with marker/cluster visualization, viewport-driven GPS fetching,
 * and a side drawer for location details.
 */

// MUI sx styles for drawer components
const drawerStyles = {
  container: (show: boolean) => ({
    position: 'absolute',
    top: '8px',
    right: '8px',
    height: 'calc(100% - 16px)',
    width: '380px',
    bgcolor: '#fff',
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15), 0 0 0 1px rgba(0, 0, 0, 0.05)',
    borderRadius: '12px',
    zIndex: 3,
    overflow: 'hidden',
    transform: show ? 'translateX(0)' : 'translateX(420px)',
    opacity: show ? 1 : 0,
    transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.3s ease',
    display: 'flex',
    flexDirection: 'column',
    '&::-webkit-scrollbar': { width: '6px' },
    '&::-webkit-scrollbar-track': { background: 'transparent' },
    '&::-webkit-scrollbar-thumb': { background: 'rgba(0, 0, 0, 0.2)', borderRadius: '3px' },
    '&::-webkit-scrollbar-thumb:hover': { background: 'rgba(0, 0, 0, 0.3)' },
  }),
  heroSection: {
    position: 'relative',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    p: '20px',
    minHeight: '120px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'flex-end',
  },
  closeButton: {
    position: 'absolute',
    top: '12px',
    right: '12px',
    width: '36px',
    height: '36px',
    bgcolor: 'rgba(255, 255, 255, 0.9)',
    backdropFilter: 'blur(4px)',
    color: '#333',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
    '&:hover': {
      bgcolor: '#fff',
      transform: 'scale(1.05)',
      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2)',
    },
    '&:active': { transform: 'scale(0.95)' },
  },
  title: {
    color: '#fff',
    fontSize: '20px',
    fontWeight: 600,
    textShadow: '0 1px 2px rgba(0, 0, 0, 0.1)',
    letterSpacing: '-0.3px',
  },
  subtitle: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: '13px',
    mt: '4px',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
  content: {
    flex: 1,
    overflowY: 'auto',
    p: 0,
  },
  section: {
    p: '16px 20px',
    borderBottom: '1px solid #f0f0f0',
    transition: 'background-color 0.15s ease',
    '&:last-child': { borderBottom: 'none' },
    '&:hover': { bgcolor: '#fafafa' },
  },
  sectionTitle: {
    fontSize: '11px',
    fontWeight: 600,
    color: '#1a73e8',
    textTransform: 'uppercase',
    letterSpacing: '0.8px',
    mb: '12px',
  },
  infoRow: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '14px',
    py: '8px',
    px: '8px',
    mx: '-8px',
    cursor: 'pointer',
    borderRadius: '8px',
    transition: 'background-color 0.15s ease',
    '&:hover': { bgcolor: 'rgba(26, 115, 232, 0.04)' },
  },
  infoIcon: {
    width: '36px',
    height: '36px',
    borderRadius: '10px',
    background: 'linear-gradient(135deg, #f5f7fa 0%, #e4e8ec 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    color: '#5f6368',
    fontSize: '14px',
  },
  infoContent: {
    flex: 1,
    minWidth: 0,
  },
  infoLabel: {
    fontSize: '11px',
    fontWeight: 500,
    color: '#80868b',
    textTransform: 'uppercase',
    letterSpacing: '0.3px',
    mb: '3px',
  },
  infoText: {
    fontSize: '14px',
    color: '#202124',
    lineHeight: 1.4,
    fontWeight: 450,
  },
  typeBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    bgcolor: 'rgba(255, 255, 255, 0.2)',
    backdropFilter: 'blur(4px)',
    color: '#fff',
    borderRadius: '20px',
    px: '12px',
    py: '4px',
    fontSize: '11px',
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    mb: '12px',
    width: 'fit-content',
  },
};

// Enhanced Google Maps-like InfoWindow styles
const infoWindowStyle: React.CSSProperties = {
  minWidth: '240px',
  maxWidth: '300px',
  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif',
  fontSize: '14px',
  lineHeight: '1.5',
  padding: '4px 2px',
};

const infoWindowHeader: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
  marginBottom: '12px',
  paddingBottom: '12px',
  borderBottom: '1px solid #e8eaed',
};

const infoWindowTitle: React.CSSProperties = {
  fontSize: '16px',
  fontWeight: 600,
  color: '#202124',
  letterSpacing: '-0.2px',
};

const infoWindowIconWrapper: React.CSSProperties = {
  width: '32px',
  height: '32px',
  borderRadius: '8px',
  background: 'linear-gradient(135deg, #ea4335 0%, #d33426 100%)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: '#fff',
  fontSize: '14px',
  boxShadow: '0 2px 6px rgba(234, 67, 53, 0.3)',
};

const infoWindowRow: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  padding: '8px 0',
  color: '#5f6368',
  fontSize: '13px',
  borderRadius: '6px',
  margin: '0 -6px',
  paddingLeft: '6px',
  paddingRight: '6px',
};

const infoWindowIconSmall: React.CSSProperties = {
  width: '28px',
  height: '28px',
  borderRadius: '6px',
  background: '#f1f3f4',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  color: '#1a73e8',
  fontSize: '12px',
};

const infoWindowValue: React.CSSProperties = {
  color: '#202124',
  fontWeight: 450,
  flex: 1,
};

const infoWindowHint: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '6px',
  fontSize: '13px',
  fontWeight: 600,
  color: '#1a73e8',
  marginTop: '12px',
  padding: '10px 16px',
  background: 'linear-gradient(135deg, #e8f0fe 0%, #d2e3fc 100%)',
  borderRadius: '8px',
  cursor: 'pointer',
  transition: 'all 0.2s ease',
};

const clusterHeaderStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
  marginBottom: '12px',
  paddingBottom: '12px',
  borderBottom: '1px solid #e8eaed',
};

const clusterIconWrapper: React.CSSProperties = {
  width: '36px',
  height: '36px',
  borderRadius: '10px',
  background: 'linear-gradient(135deg, #FF6B35 0%, #f54d00 100%)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: '#fff',
  fontSize: '14px',
  fontWeight: 700,
  boxShadow: '0 2px 8px rgba(255, 107, 53, 0.35)',
};

const clusterBadge: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  background: 'linear-gradient(135deg, #1a73e8 0%, #1557b0 100%)',
  color: '#fff',
  borderRadius: '20px',
  padding: '4px 12px',
  fontSize: '12px',
  fontWeight: 600,
  marginLeft: '8px',
  boxShadow: '0 2px 6px rgba(26, 115, 232, 0.3)',
};

// Legacy styles (kept for compatibility)
const paragraphStyle = {
  margin: '4px 0',
};

const boldTextStyle = {
  fontWeight: 'bold',
};

/**
 * Normalized location shape used by map rendering and marker detail UI.
 * API responses are converted to this structure so map layers can consume a single contract.
 */
export interface LocationData {
  id: string;
  latitude: number;
  longitude: number;
  locationType?: string;
  siteStatus?: string;
  city?: string;
  state?: string;
  code?: any;
  region?: string;
  manager?: string;
  address?: string;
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
  height: 'calc(100dvh - 188px)',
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

// Function to create custom cluster icon with count
const createClusterIcon = (count: number, size = 40) => {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <circle cx="${size / 2}" cy="${size / 2}" r="${size / 2 - 2}" fill="#FF6B35" stroke="#FFFFFF" stroke-width="3" opacity="0.9"/>
      <text x="${size / 2}" y="${size / 2}" text-anchor="middle" dy=".3em" font-family="Arial, sans-serif" font-size="${size / 3}" font-weight="bold" fill="#FFFFFF">${count}</text>
    </svg>
  `;
  return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
};

// Static libraries array to prevent LoadScript reload
const libraries: 'places'[] = ['places'];

export const LocationsGoogleMap: FC<LogisticsFleetMapProps> = ({ locationData = [] }) => {
  // ── State & Refs ────────────────────────────────────────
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
  const [apiClusters, setApiClusters] = useState<GPSCluster[]>([]);
  const [isClusteringEnabled, setIsClusteringEnabled] = useState<boolean>(false);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const inFlightRequestRef = useRef(false);
  const latestRequestIdRef = useRef(0);
  const clusterIconCacheRef = useRef<Map<number, google.maps.Icon>>(new Map());
  const [selectedCluster, setSelectedCluster] = useState<GPSCluster | null>(null);

  // ── Memoized marker visuals ─────────────────────────────
  // Create custom marker icons
  const customMarkerIcon = createCircleIcon('#4285F4', '#FFFFFF', 20, 20);
  const selectedMarkerIcon = createCircleIcon('#d63031', '#FFFFFF', 25, 25);
  const defaultMarkerIconConfig = useMemo<google.maps.Icon>(
    () => ({
      url: customMarkerIcon,
      scaledSize: { width: 20, height: 20 } as google.maps.Size,
      anchor: { x: 10, y: 10 } as google.maps.Point,
    }),
    [customMarkerIcon]
  );
  const selectedMarkerIconConfig = useMemo<google.maps.Icon>(
    () => ({
      url: selectedMarkerIcon,
      scaledSize: { width: 25, height: 25 } as google.maps.Size,
      anchor: { x: 12.5, y: 12.5 } as google.maps.Point,
    }),
    [selectedMarkerIcon]
  );
  const getClusterMarkerIcon = useCallback((count: number): google.maps.Icon => {
    const existingIcon = clusterIconCacheRef.current.get(count);
    if (existingIcon) return existingIcon;
    const icon = {
      url: createClusterIcon(count),
      scaledSize: { width: 40, height: 40 } as google.maps.Size,
      anchor: { x: 20, y: 20 } as google.maps.Point,
    };
    clusterIconCacheRef.current.set(count, icon);
    return icon;
  }, []);
  // const [selectedLocation, setSelectedLocation] = useState<LocationData | null>(null);

  const handleMarkerHover = (location: LocationData) => {
    setHoveredLocation(location);
    setFocusedMarkerId(location.id);
    setSelectedLocation(location); // Show InfoWindow on hover
  };

  const handleMarkerOut = () => {
    setHoveredLocation(null);
    setFocusedMarkerId('');
    setSelectedLocation(null); // Hide InfoWindow on mouse out
  };

  const handleClusterClick = useCallback(
    (cluster: GPSCluster) => {
      if (!mapRef.current) return;

      setSelectedCluster(cluster);

      // Pan to cluster center
      if (cluster.latitude && cluster.longitude) {
        mapRef.current.panTo({ lat: cluster.latitude, lng: cluster.longitude });

        // Zoom in to show locations within the cluster
        const newZoom = Math.min((currentZoom || defaultZoomLevel) + 3, 15);
        mapRef.current.setZoom(newZoom);
      }
    },
    [currentZoom]
  );

  const handleClusterInfoWindowClose = () => {
    setSelectedCluster(null);
  };

  // ── Google Maps bootstrap & clustering mode ─────────────
  const { isLoaded } = useLoadScript({
    googleMapsApiKey: googleMapConfig.apiKey,
    libraries,
  });
  const hasServerClusters = apiClusters.length > 0;
  // Prefer server-provided clusters when available to avoid double-clustering the same dataset.
  const shouldUseClientClusterer = isClusteringEnabled && !hasServerClusters;

  // Initialize MarkerClusterer if the map has changed
  useEffect(() => {
    if (mapRef.current && !clusterer.current) {
      clusterer.current = new MarkerClusterer({ map: mapRef.current });
    }
  }, []);

  useEffect(() => {
    if (locationsChecked && shouldUseClientClusterer) {
      clusterer.current?.clearMarkers();
      clusterer.current?.addMarkers(Object.values(markers));
    } else {
      clusterer.current?.clearMarkers();
    }
  }, [markers, locationsChecked, shouldUseClientClusterer]);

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

    setMarkers(prev => {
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

    // Only handle marker detail drawer on click, not InfoWindow
    handleMarkerClick(location);
    if (ev.latLng) {
      mapRef.current?.panTo(ev.latLng);
    }
  }, []);

  useEffect(() => {
    if (selectedLocation && mapRef.current) {
      const { latitude, longitude } = selectedLocation;
      // Only pan to location on click, not on hover
      // mapRef.current.panTo({ lat: latitude, lng: longitude });
    }
  }, [selectedLocation]);

  const handleMarkerClick = useCallback((location: LocationData) => {
    setMarkerDetailDrawerContent(location);
    setIsMarkerDetailDrawerOpen(true);
  }, []);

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
  const mapApiLocationToLocationData = useCallback((apiLocation: any, index: number): LocationData => {
    return {
      id: String(apiLocation.code || apiLocation.id || `viewport-${index}`),
      latitude: apiLocation.latitude || 0,
      longitude: apiLocation.longitude || 0,
      locationType: apiLocation.type || '-',
      siteStatus: apiLocation.status || '-',
      manager: apiLocation.manager || '-',
      address: apiLocation.address || '-',
      city: apiLocation.city || '-',
      state: apiLocation.state || '-',
      region: apiLocation.region || '-',
    };
  }, []);

  /**
   * Fetches coordinates for the current viewport bounds
   * @param bounds - Current map bounds
   * @param incomingSouthernWestBounds - Southwest corner of bounds
   * @param incomingNorthEasterBounds - Northeast corner of bounds
   * @param searchQuery
   * @param zoomLevel - Current zoom level (optional, falls back to currentZoom state)
   */
  const callForMarkerPointers = async (
    bounds: google.maps.LatLngBounds,
    incomingSouthernWestBounds: google.maps.LatLng,
    incomingNorthEasterBounds: google.maps.LatLng,
    searchQuery?: string,
    zoomLevel?: number
  ) => {
    // Ref-based guard avoids stale-closure issues during rapid pan/zoom events.
    if (inFlightRequestRef.current) {
      console.log('⏳ API call already in progress, skipping...');
      return;
    }

    try {
      inFlightRequestRef.current = true;
      // Monotonic request id lets us ignore out-of-order responses after newer viewport fetches start.
      const requestId = ++latestRequestIdRef.current;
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
      // Use the passed zoomLevel parameter or fall back to currentZoom state
      const effectiveZoomLevel = zoomLevel !== undefined ? zoomLevel : currentZoom;
      requestParams.zoomLevel = effectiveZoomLevel as unknown as string;
      requestParams.limit = 1000;
      requestParams.searchTerm = searchQuery || undefined;

      console.log('🔄 Fetching coordinates for viewport...', {
        bounds: bounds.toString(),
        zoomLevel: effectiveZoomLevel,
      });

      const responseCoordinatesData = (await GPSRequestInterface.FetchCoordinatesForViewport(requestParams)) as GPSCoordinatesResponseDTO;
      console.log('✅ Coordinates fetched successfully:', responseCoordinatesData);

      const actualCoordinates = responseCoordinatesData.locations;
      const actualCluster = responseCoordinatesData.clusters;
      // Drop stale responses so old viewport data does not overwrite newer map state.
      if (requestId !== latestRequestIdRef.current) return;

      console.log('✅ Actual coordinates fetched successfully:', actualCoordinates);
      console.log('✅ Actual cluster fetched successfully:', actualCluster);

      // Map API locations to LocationData interface and update state
      if (actualCoordinates && Array.isArray(actualCoordinates)) {
        const mappedLocations = actualCoordinates.map(mapApiLocationToLocationData);
        setApiClusters(actualCluster || []);
        setApiLocations(mappedLocations);
        console.log('✅ Mapped API locations:', mappedLocations);
      } else {
        setApiLocations([]);
        setApiClusters([]);
        console.log('⚠️ No locations found in API response');
      }
    } catch (error: any) {
      console.error('❌ Error fetching coordinates for viewport:', error);
      setCoordinatesError(error instanceof Error ? error.message : 'Failed to fetch coordinates');

      // Optional: Show user-friendly error message
      // You might want to show a toast notification or update UI state

      const statusCode = error?.status;
      let errorData = error?.error || error?.message;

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
      inFlightRequestRef.current = false;
      setIsLoadingCoordinates(false);
    }
  };

  /**
   * Debounced version of callForMarkerPointers to prevent excessive API calls
   * @param bounds - Current map bounds
   * @param incomingSouthernWestBounds - Southwest corner of bounds
   * @param incomingNorthEasterBounds - Northeast corner of bounds
   * @param zoom - Current zoom level
   */
  const debouncedCallForMarkerPointers = useCallback(
    (bounds: google.maps.LatLngBounds, incomingSouthernWestBounds: google.maps.LatLng, incomingNorthEasterBounds: google.maps.LatLng, zoom: number) => {
      // Clear existing timer
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }

      // Set new timer
      debounceTimerRef.current = setTimeout(() => {
        void callForMarkerPointers(bounds, incomingSouthernWestBounds, incomingNorthEasterBounds, undefined, zoom);
      }, 500); // 500ms balances API load reduction and map responsiveness while panning.
    },
    [callForMarkerPointers]
  );

  // ── Viewport event handling ─────────────────────────────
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

    debouncedCallForMarkerPointers(bounds, sw, ne, zoom);
  }, []);

  // Combine existing locationData with API-fetched locations
  const allLocations = useMemo(() => [...locationData, ...apiLocations], [locationData, apiLocations]);
  const apiLocationIds = useMemo(() => new Set(apiLocations.map(location => location.id)), [apiLocations]);

  // ── Derived data (filtering & render source) ────────────
  // Filter and group location data based on selected regions, state and location type
  const filteredLocationData = useMemo(
    () =>
      locationsChecked
        ? lastSelectedFilter === 'region' && selectedRegions.length > 0
          ? allLocations.filter(
              location =>
                location.region &&
                selectedRegions.includes(location.region) &&
                (!selectedStates.length || (location.state && selectedStates.includes(location.state))) &&
                (!selectedLocationType.length || (location.locationType && selectedLocationType.includes(location.locationType)))
            )
          : lastSelectedFilter === 'state' && selectedStates.length > 0
            ? allLocations.filter(
                location =>
                  location.state &&
                  selectedStates.includes(location.state) &&
                  (!selectedRegions.length || (location.region && selectedRegions.includes(location.region))) &&
                  (!selectedLocationType.length || (location.locationType && selectedLocationType.includes(location.locationType)))
              )
            : lastSelectedFilter === 'locationType' && selectedLocationType.length > 0
              ? allLocations.filter(
                  location =>
                    location.locationType &&
                    selectedLocationType.includes(location.locationType) &&
                    (!selectedRegions.length || (location.region && selectedRegions.includes(location.region))) &&
                    (!selectedStates.length || (location.state && selectedStates.includes(location.state)))
                )
              : selectedRegions.length > 0 || selectedStates.length > 0 || selectedLocationType.length > 0
                ? allLocations.filter(
                    location =>
                      (selectedRegions.length > 0 ? location.region && selectedRegions.includes(location.region) : true) &&
                      (selectedStates.length > 0 ? location.state && selectedStates.includes(location.state) : true) &&
                      (selectedLocationType.length > 0 ? location.locationType && selectedLocationType.includes(location.locationType) : true)
                  )
                : allLocations
        : [],
    [allLocations, lastSelectedFilter, locationsChecked, selectedLocationType, selectedRegions, selectedStates]
  );

  const renderedLocationData = useMemo(
    // When server clusters are active, hide matching raw API markers to prevent duplicate visual layers.
    () => (hasServerClusters ? filteredLocationData.filter(location => !apiLocationIds.has(location.id)) : filteredLocationData),
    [apiLocationIds, filteredLocationData, hasServerClusters]
  );

  if (!isLoaded) {
    return <div>Loading...</div>;
  }

  // ── Render ──────────────────────────────────────────────
  return (
    <Box sx={{ position: 'relative' }}>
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
          mapRef={mapRef as React.RefObject<google.maps.Map>}
          currentZoom={currentZoom}
        />
      </Box>

      <GoogleMap
        mapContainerStyle={mapContainerStyle}
        center={defaultCenter}
        zoom={defaultZoomLevel}
        onLoad={map => {
          mapRef.current = map;
        }}
        onZoomChanged={onBoundsChanged}
        onBoundsChanged={onBoundsChanged}
        options={{
          mapTypeControl: true,
          fullscreenControl: true,
          minZoom: 4,
          maxZoom: 20,
          mapTypeControlOptions: {
            position: google.maps.ControlPosition.TOP_RIGHT,
          },
        }}
      >
        {renderedLocationData.map(location => (
          <Marker
            key={location.id}
            position={{ lat: location.latitude, lng: location.longitude }}
            icon={selectedLocation?.id === location.id ? selectedMarkerIconConfig : defaultMarkerIconConfig}
            onLoad={marker => setMarkerRef(marker, location.id)}
            onUnmount={() => setMarkerRef(null, location.id)}
            onClick={ev => handleClick(ev, location)}
            onMouseOver={() => handleMarkerHover(location)}
            onMouseOut={handleMarkerOut}
          />
        ))}

        {/* Render cluster markers */}
        {!shouldUseClientClusterer &&
          apiClusters &&
          apiClusters.length > 0 &&
          apiClusters.map(
            (cluster, index) =>
              cluster.latitude &&
              cluster.longitude && (
                <Marker
                  key={cluster.clusterId || `cluster-${index}`}
                  position={{ lat: cluster.latitude, lng: cluster.longitude }}
                  icon={getClusterMarkerIcon(cluster.count || 0)}
                  onClick={() => handleClusterClick(cluster)}
                  zIndex={1000}
                />
              )
          )}

        {selectedLocation && selectedLocation.id && (
          <InfoWindow
            anchor={markers[selectedLocation.id]}
            position={{ lat: selectedLocation.latitude, lng: selectedLocation.longitude }}
            onCloseClick={handleInfoWindowClose}
          >
            <div style={infoWindowStyle}>
              {/* Location Header with Icon */}
              <div style={infoWindowHeader}>
                <div style={infoWindowIconWrapper}>
                  <FontAwesomeIcon icon={faLocationDot} />
                </div>
                <div>
                  <div style={infoWindowTitle} title={selectedLocation.id}>
                    {selectedLocation.id}
                  </div>
                  {selectedLocation.locationType && selectedLocation.locationType !== '-' && (
                    <div style={{ fontSize: '12px', color: '#5f6368', marginTop: '2px' }}>{selectedLocation.locationType}</div>
                  )}
                </div>
              </div>

              {/* Coordinates */}
              <div style={infoWindowRow}>
                <div style={infoWindowIconSmall}>
                  <FontAwesomeIcon icon={faMapPin} />
                </div>
                <span style={infoWindowValue}>
                  {selectedLocation.latitude?.toFixed(4)}, {selectedLocation.longitude?.toFixed(4)}
                </span>
              </div>

              {/* Address (if available) */}
              {selectedLocation.address && selectedLocation.address !== '-' && (
                <div style={infoWindowRow}>
                  <div style={infoWindowIconSmall}>
                    <FontAwesomeIcon icon={faBuilding} />
                  </div>
                  <span style={infoWindowValue}>
                    {selectedLocation.address}
                    {selectedLocation.city && selectedLocation.city !== '-' && `, ${selectedLocation.city}`}
                    {selectedLocation.state && selectedLocation.state !== '-' && `, ${selectedLocation.state}`}
                  </span>
                </div>
              )}

              {/* Click hint button */}
              <div style={infoWindowHint} onClick={() => handleMarkerClick(selectedLocation)}>
                <span>View full details</span>
                <span style={{ fontSize: '16px' }}>→</span>
              </div>
            </div>
          </InfoWindow>
        )}

        {/* Cluster InfoWindow */}
        {selectedCluster && selectedCluster.latitude && selectedCluster.longitude && (
          <InfoWindow position={{ lat: selectedCluster.latitude, lng: selectedCluster.longitude }} onCloseClick={handleClusterInfoWindowClose}>
            <div style={infoWindowStyle}>
              {/* Cluster Header with Icon */}
              <div style={clusterHeaderStyle}>
                <div style={clusterIconWrapper}>{selectedCluster.count}</div>
                <div>
                  <div style={infoWindowTitle}>Location Cluster</div>
                  <div style={{ fontSize: '12px', color: '#5f6368', marginTop: '2px' }}>{selectedCluster.count} locations grouped</div>
                </div>
              </div>

              {/* Primary Type */}
              {selectedCluster.primaryType && (
                <div style={infoWindowRow}>
                  <div style={infoWindowIconSmall}>
                    <FontAwesomeIcon icon={faBuilding} />
                  </div>
                  <span style={infoWindowValue}>Primarily {selectedCluster.primaryType}</span>
                </div>
              )}

              {/* Coordinates */}
              <div style={infoWindowRow}>
                <div style={infoWindowIconSmall}>
                  <FontAwesomeIcon icon={faMapPin} />
                </div>
                <span style={infoWindowValue}>
                  {selectedCluster.latitude?.toFixed(5)}, {selectedCluster.longitude?.toFixed(5)}
                </span>
              </div>

              {/* Zoom hint button */}
              <div
                style={{
                  ...infoWindowHint,
                  background: 'linear-gradient(135deg, #fff3e0 0%, #ffe0b2 100%)',
                  color: '#e65100',
                }}
                onClick={() => handleClusterClick(selectedCluster)}
              >
                <span>Click to zoom in</span>
                <span style={{ fontSize: '16px' }}>↗</span>
              </div>
            </div>
          </InfoWindow>
        )}
        {/* Location Detail Drawer - Using MUI Components */}
        <Box sx={drawerStyles.container(isMarkerDetailDrawerOpen)}>
          {MarkerDetaildrawerContent && (
            <>
              {/* Hero Section with gradient background */}
              <Box sx={drawerStyles.heroSection}>
                <IconButton onClick={handleMarkerDetailDrawerClose} sx={drawerStyles.closeButton}>
                  <FontAwesomeIcon icon={faXmark} />
                </IconButton>

                {/* Location Type Badge */}
                {MarkerDetaildrawerContent.locationType && MarkerDetaildrawerContent.locationType !== '-' && (
                  <Box sx={drawerStyles.typeBadge}>
                    <FontAwesomeIcon icon={faBuilding} style={{ marginRight: '6px', fontSize: '10px' }} />
                    {MarkerDetaildrawerContent.locationType}
                  </Box>
                )}

                <Typography sx={drawerStyles.title}>{MarkerDetaildrawerContent.id}</Typography>
                <Box sx={drawerStyles.subtitle}>
                  <FontAwesomeIcon icon={faMapPin} style={{ fontSize: '11px' }} />
                  {MarkerDetaildrawerContent.latitude.toFixed(4)}, {MarkerDetaildrawerContent.longitude.toFixed(4)}
                </Box>
              </Box>

              <Box sx={drawerStyles.content}>
                {/* Location Details Section */}
                <Box sx={drawerStyles.section}>
                  <Typography sx={drawerStyles.sectionTitle}>Location Details</Typography>

                  <Box sx={drawerStyles.infoRow}>
                    <Box sx={drawerStyles.infoIcon}>
                      <FontAwesomeIcon icon={faLocationDot} style={{ color: '#ea4335' }} />
                    </Box>
                    <Box sx={drawerStyles.infoContent}>
                      <Typography sx={drawerStyles.infoLabel}>Address</Typography>
                      <Typography sx={drawerStyles.infoText}>
                        {MarkerDetaildrawerContent.address && MarkerDetaildrawerContent.address !== '-' ? MarkerDetaildrawerContent.address : 'Not available'}
                      </Typography>
                    </Box>
                  </Box>

                  {((MarkerDetaildrawerContent.city && MarkerDetaildrawerContent.city !== '-') ||
                    (MarkerDetaildrawerContent.state && MarkerDetaildrawerContent.state !== '-')) && (
                    <Box sx={drawerStyles.infoRow}>
                      <Box sx={drawerStyles.infoIcon}>
                        <FontAwesomeIcon icon={faBuilding} style={{ color: '#5f6368' }} />
                      </Box>
                      <Box sx={drawerStyles.infoContent}>
                        <Typography sx={drawerStyles.infoLabel}>City, State</Typography>
                        <Typography sx={drawerStyles.infoText}>
                          {[MarkerDetaildrawerContent.city, MarkerDetaildrawerContent.state].filter(v => v && v !== '-').join(', ') || 'Not available'}
                        </Typography>
                      </Box>
                    </Box>
                  )}

                  {MarkerDetaildrawerContent.region && MarkerDetaildrawerContent.region !== '-' && (
                    <Box sx={drawerStyles.infoRow}>
                      <Box sx={drawerStyles.infoIcon}>
                        <FontAwesomeIcon icon={faMapPin} style={{ color: '#1a73e8' }} />
                      </Box>
                      <Box sx={drawerStyles.infoContent}>
                        <Typography sx={drawerStyles.infoLabel}>Region</Typography>
                        <Typography sx={drawerStyles.infoText}>{MarkerDetaildrawerContent.region}</Typography>
                      </Box>
                    </Box>
                  )}
                </Box>

                {/* Coordinates Section */}
                <Box sx={drawerStyles.section}>
                  <Typography sx={drawerStyles.sectionTitle}>Coordinates</Typography>
                  <Box sx={drawerStyles.infoRow}>
                    <Box sx={drawerStyles.infoIcon}>
                      <FontAwesomeIcon icon={faMapPin} style={{ color: '#34a853' }} />
                    </Box>
                    <Box sx={drawerStyles.infoContent}>
                      <Typography sx={drawerStyles.infoLabel}>Latitude / Longitude</Typography>
                      <Typography sx={drawerStyles.infoText}>
                        {MarkerDetaildrawerContent.latitude.toFixed(6)}, {MarkerDetaildrawerContent.longitude.toFixed(6)}
                      </Typography>
                    </Box>
                  </Box>
                </Box>

                {/* Management Section */}
                {((MarkerDetaildrawerContent.manager && MarkerDetaildrawerContent.manager !== '-') ||
                  (MarkerDetaildrawerContent.siteStatus && MarkerDetaildrawerContent.siteStatus !== '-')) && (
                  <Box sx={drawerStyles.section}>
                    <Typography sx={drawerStyles.sectionTitle}>Management</Typography>

                    {MarkerDetaildrawerContent.manager && MarkerDetaildrawerContent.manager !== '-' && (
                      <Box sx={drawerStyles.infoRow}>
                        <Box sx={drawerStyles.infoIcon}>
                          <FontAwesomeIcon icon={faUser} style={{ color: '#5f6368' }} />
                        </Box>
                        <Box sx={drawerStyles.infoContent}>
                          <Typography sx={drawerStyles.infoLabel}>Site Manager</Typography>
                          <Typography sx={drawerStyles.infoText}>{MarkerDetaildrawerContent.manager}</Typography>
                        </Box>
                      </Box>
                    )}

                    {MarkerDetaildrawerContent.siteStatus && MarkerDetaildrawerContent.siteStatus !== '-' && (
                      <Box sx={drawerStyles.infoRow}>
                        <Box sx={drawerStyles.infoIcon}>
                          <FontAwesomeIcon icon={faCircleInfo} style={{ color: '#5f6368' }} />
                        </Box>
                        <Box sx={drawerStyles.infoContent}>
                          <Typography sx={drawerStyles.infoLabel}>Site Status</Typography>
                          <Box
                            component='span'
                            sx={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '6px',
                              background:
                                MarkerDetaildrawerContent.siteStatus?.toLowerCase() === 'active'
                                  ? 'linear-gradient(135deg, #e6f4ea 0%, #ceead6 100%)'
                                  : MarkerDetaildrawerContent.siteStatus?.toLowerCase() === 'inactive'
                                    ? 'linear-gradient(135deg, #fce8e6 0%, #f8d7da 100%)'
                                    : 'linear-gradient(135deg, #f1f3f4 0%, #e8eaed 100%)',
                              color:
                                MarkerDetaildrawerContent.siteStatus?.toLowerCase() === 'active'
                                  ? '#137333'
                                  : MarkerDetaildrawerContent.siteStatus?.toLowerCase() === 'inactive'
                                    ? '#c5221f'
                                    : '#5f6368',
                              borderRadius: '6px',
                              px: '12px',
                              py: '6px',
                              fontSize: '12px',
                              fontWeight: 600,
                            }}
                          >
                            <Box
                              component='span'
                              sx={{
                                width: '8px',
                                height: '8px',
                                borderRadius: '50%',
                                bgcolor:
                                  MarkerDetaildrawerContent.siteStatus?.toLowerCase() === 'active'
                                    ? '#34a853'
                                    : MarkerDetaildrawerContent.siteStatus?.toLowerCase() === 'inactive'
                                      ? '#ea4335'
                                      : '#9aa0a6',
                              }}
                            />
                            {MarkerDetaildrawerContent.siteStatus}
                          </Box>
                        </Box>
                      </Box>
                    )}
                  </Box>
                )}
              </Box>
            </>
          )}
        </Box>
      </GoogleMap>

      {isLoadingCoordinates && (
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            zIndex: 11,
            bgcolor: 'rgba(255, 255, 255, 0.6)',
            backdropFilter: 'blur(2px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'all',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 1,
              px: 2.5,
              py: 1.5,
              borderRadius: 1.5,
              bgcolor: 'rgba(255,255,255,0.92)',
              boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
            }}
          >
            <CircularProgress size={28} />
            <Typography variant='body2' sx={{ fontWeight: 500 }}>
              Mapping locations...
            </Typography>
          </Box>
        </Box>
      )}
    </Box>
  );
};
