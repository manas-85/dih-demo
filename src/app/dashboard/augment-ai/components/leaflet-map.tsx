'use client';

import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet default icon issue
if (typeof window !== 'undefined') {
  delete (L.Icon.Default.prototype as any)._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
    iconUrl: require('leaflet/dist/images/marker-icon.png'),
    shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
  });
}

const LeafletMap = ({ data }: { data: any }) => {
  const getMapSettings = (markers: any[]) => {
    if (!markers || markers.length === 0) {
      return {
        center: [0, 0] as [number, number],
        zoom: 2,
      };
    }

    const lats = markers.map(m => m.latitude);
    const lngs = markers.map(m => m.longitude);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);

    const center: [number, number] = [(minLat + maxLat) / 2, (minLng + maxLng) / 2];

    const latDiff = maxLat - minLat;
    const lngDiff = maxLng - minLng;
    const maxDiff = Math.max(latDiff, lngDiff);

    let zoom = 10;
    if (maxDiff > 20) zoom = 4;
    else if (maxDiff > 10) zoom = 5;
    else if (maxDiff > 5) zoom = 6;
    else if (maxDiff > 2) zoom = 7;
    else if (maxDiff > 1) zoom = 8;
    else if (maxDiff > 0.5) zoom = 9;

    return { center, zoom };
  };

  const getMarkers = () => {
    if (data.locations) {
      return data.locations.map((loc: any, index: number) => {
        if (loc.site_code) {
          return {
            id: index,
            name: loc.site_code,
            latitude: loc.latitude,
            longitude: loc.longitude,
            markerSize: 10,
            color: '#3A6EA5',
            capacity: loc.capacity,
          };
        }
        return {
          id: index,
          name: loc.name,
          latitude: loc.lat || loc.latitude,
          longitude: loc.lon || loc.longitude,
          markerSize: 10,
          color: '#3A6EA5',
        };
      });
    } else if (data.regions) {
      return data.regions.map((region: any, index: number) => ({
        id: index,
        name: region.name,
        latitude: region.latitude,
        longitude: region.longitude,
        markerSize: region.markerSize || 10,
        color: region.color || '#3A6EA5',
        locations: region.locations,
      }));
    }
    return [];
  };

  const markers = getMarkers();
  const { center, zoom } = getMapSettings(markers);

  return (
    <MapContainer center={center} zoom={zoom} style={{ height: '400px', width: '100%' }}>
      <TileLayer
        url='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      {markers.map((marker: any) => (
        <Marker
          key={marker.id}
          position={[marker.latitude, marker.longitude]}
          icon={L.divIcon({
            className: 'custom-marker',
            html: `<div style="background-color: ${marker.color}; width: ${marker.markerSize}px; height: ${marker.markerSize}px; border-radius: 50%; border: 2px solid white;"></div>`,
            iconSize: [marker.markerSize, marker.markerSize],
            iconAnchor: [marker.markerSize / 2, marker.markerSize / 2],
          })}
        >
          <Popup>
            <div style={{ padding: '5px' }}>
              <strong>{marker.name}</strong>
              {marker.capacity && (
                <>
                  <br />
                  <span>Capacity: {marker.capacity} kW</span>
                </>
              )}
              {marker.locations && (
                <>
                  <br />
                  <span>Locations: {marker.locations}</span>
                </>
              )}
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
};

export default LeafletMap;
