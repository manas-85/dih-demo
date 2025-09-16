import React, { FC, useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import MapboxGeocoder from '@mapbox/mapbox-gl-geocoder';
import 'mapbox-gl/dist/mapbox-gl.css';
import '@mapbox/mapbox-gl-geocoder/dist/mapbox-gl-geocoder.css';
import { Drawer, List, ListItem, ListItemText, IconButton } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import { mapboxConfig } from 'src/config';
import type { Vehicle } from 'src/types/logistics';
import type { FlyToOptions } from 'mapbox-gl';
import { LocationsMapBoxDrawer } from './locations-mapBox-drawer';
import { LogisticsFleetToolbar } from './logistics-fleet-toolbar';
import { LocationsMapBoxList } from './locations-mapBox-list';

mapboxgl.accessToken = mapboxConfig.apiKey;

const VIEW_STATE = {
  // latitude: 40.74281576586265,
  // longitude: -73.99277240443942,
  latitude: 39.3812661305678,
  longitude: -97.9222112121185,
  zoom: 3,
};

interface LocationInfo {
  imageUrl: string;
  description: string;
}
interface LocatinData {
  id: string;
  latitude: number;
  longitude: number;
  locationType?: string;
  siteStatus?: string;
}
interface LogisticsFleetMapProps {
  locationData?: LocatinData[];
  //onSearchLocationChange?: (locations: mapboxgl.LngLat[]) => void;
}

// Example function to fetch location information
async function fetchLocationInfo(lng: number, lat: number): Promise<LocationInfo> {
  return {
    imageUrl: 'https://via.placeholder.com/150',
    description: `Information about the location at (${lat}, ${lng})`,
  };
}

export const LocationsMapBox: FC<LogisticsFleetMapProps> = (props) => {
  const { locationData = [] } = props;
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const [searchLocation, setSearchLocation] = useState<mapboxgl.LngLat | null>(null);
  const [currentMarker, setCurrentMarker] = useState<mapboxgl.Marker | null>(null);
  const [currentPopup, setCurrentPopup] = useState<mapboxgl.Popup | null>(null);
  const [savedLocations, setSavedLocations] = useState<
    {
      lngLat: mapboxgl.LngLat;
      description: string;
      id: string;
      locationType?: string;
      siteStatus?: string;
    }[]
  >([]);
  const [currentLocationId, setCurrentLocationId] = useState<string | undefined>();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (mapContainerRef.current) {
      mapRef.current = new mapboxgl.Map({
        container: mapContainerRef.current,
        style: 'mapbox://styles/mapbox/streets-v11',
        center: [VIEW_STATE.longitude, VIEW_STATE.latitude],
        zoom: VIEW_STATE.zoom,
      });

      const geocoder = new MapboxGeocoder({
        accessToken: mapboxgl.accessToken,
        mapboxgl: mapboxgl,
        marker: false,
        reverseGeocode: true,
      });
      geocoder.on('result', async (event) => {
        console.log('result', event.result);
        const center = event.result.geometry.coordinates;
        setSearchLocation(new mapboxgl.LngLat(center[0], center[1]));
        // Check if the coordinates exist in locationData
        const existingLocation = locationData.find(
          (location) => location.latitude === center[1] && location.longitude === center[0]
        );
        // Prepare popup content
        let popupContent = '';
        if (existingLocation) {
          popupContent = `<h3>Location ID: ${existingLocation.id}</h3><p>${event.result.place_name}</p>`;
        } else {
          popupContent = `<h3>${event.result.text}</h3><p>${event.result.place_name}</p>`;
        }
        const newPopup = new mapboxgl.Popup({ offset: 2 }).setHTML(popupContent);
        const newMarker = new mapboxgl.Marker()
          .setLngLat(center)
          .setPopup(newPopup)
          .addTo(mapRef.current!)
          .togglePopup();

        setCurrentMarker(newMarker);
        setCurrentPopup(newPopup);

        // Update saved locations with the searched result
        setSavedLocations((prev) => [
          ...prev,
          {
            lngLat: new mapboxgl.LngLat(center[0], center[1]),
            description: event.result.place_name,
            id: existingLocation ? existingLocation.id : event.result.id,
            locationType: existingLocation ? existingLocation.locationType : undefined,
            siteStatus: existingLocation ? existingLocation.siteStatus : undefined,
          },
        ]);
        setCurrentLocationId(existingLocation ? existingLocation.id : event.result.id);
      });

      // geocoder.on('clear', () => {
      //   setSearchLocation(null);
      //   if (currentMarker) {
      //     currentMarker.remove();
      //     setCurrentMarker(null);
      //   }
      //   if (currentPopup) {
      //     console.log('true');
      //     currentPopup.remove();
      //     setCurrentPopup(null);
      //   }
      // });

      mapRef.current.addControl(geocoder, 'top-right');

      // Add markers for each location
      locationData.forEach((location) => {
        const { latitude, longitude, id } = location;
        const marker = new mapboxgl.Marker()
          .setLngLat([longitude, latitude])
          .addTo(mapRef.current!);

        // Add click event listener to the marker
        marker.getElement().addEventListener('click', () => {
          handleLocationDataClick(new mapboxgl.LngLat(longitude, latitude), id);
        });
      });

      return () => {
        mapRef.current!.remove();
      };
    }
  }, [locationData]);

  const handleLocationDataClick = (lngLat: mapboxgl.LngLat, id: string) => {
    // Zoom in to the clicked location
    if (mapRef.current) {
      mapRef.current.flyTo({
        center: lngLat,
        zoom: 10,
        essential: true,
      });

      const newPopup = new mapboxgl.Popup({ offset: 2 }).setHTML(
        `<h3>Location ID: ${id}</h3><p>Longitude: ${lngLat.lng}</p><p>Latitude: ${lngLat.lat}</p>`
      );
      const newMarker = new mapboxgl.Marker()
        .setLngLat(lngLat)
        .setPopup(newPopup)
        .addTo(mapRef.current!)
        .togglePopup();
    }
  };
  const handleLocationClick = (lngLat: mapboxgl.LngLat, locationId: string) => {
    if (mapRef.current) {
      mapRef.current.flyTo({
        center: lngLat,
        zoom: 11,
        essential: true,
      });
      setSearchLocation(lngLat);
    }
    setCurrentLocationId(locationId);
    //  setDrawerOpen(false);
  };
  useEffect(() => {
    if (savedLocations.length > 0) {
      setDrawerOpen(true);
    }
  }, [savedLocations.length]);
  const handleDrawerOpen = () => {
    setDrawerOpen(true);
  };

  const handleDrawerClose = () => {
    setDrawerOpen(false);
  };
  useEffect(() => {
    if (mapRef.current && searchLocation) {
      mapRef.current.flyTo({
        center: searchLocation,
        zoom: 10,
        essential: true,
      });
    }
  }, [searchLocation]);
  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <div
        ref={mapContainerRef}
        style={{ width: '100%', height: '100%' }}
      />
      {savedLocations.length > 0 && (
        <IconButton
          onClick={() => setDrawerOpen(true)}
          style={{ position: 'absolute', top: 10, left: 10, zIndex: 1, backgroundColor: 'white' }}
        >
          <MenuIcon />
        </IconButton>
      )}
      <LocationsMapBoxDrawer
        open={drawerOpen}
        onClose={handleDrawerClose}
        container={mapContainerRef.current}
      >
        <LocationsMapBoxList
          savedLocations={savedLocations}
          onLocationClick={handleLocationClick}
          currentLocationId={currentLocationId}
        />
      </LocationsMapBoxDrawer>
    </div>
  );
};
