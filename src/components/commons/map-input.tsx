'use client';
import {
  GoogleMap,
  StandaloneSearchBox,
  useJsApiLoader,
} from '@react-google-maps/api';
import React, { useEffect, useRef, useState } from 'react';

const containerStyle = {
  width: '100%',
  height: '400px',
};

interface GoogleMapComponentProps {
  defaultLocation?: { lat: number; lng: number };
  onLocationChange?: (lat: number, lng: number) => void;
}

function GoogleMapComponent({
  onLocationChange,
  defaultLocation,
}: GoogleMapComponentProps) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAP_API_KEY;
  if (!apiKey) {
    throw new Error(
      'Google Maps API key is missing. Set NEXT_PUBLIC_GOOGLE_MAP_API_KEY in your environment variables.',
    );
  }
  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: apiKey,
    libraries: ['places', 'geometry', 'geocoding'],
  });

  const [center, setCenter] = useState<google.maps.LatLngLiteral>(
    defaultLocation || { lat: -6.2088, lng: 106.8456 },
  );
  const currentMarkerRef = useRef<google.maps.Marker | null>(null);
  const mapRef = useRef<google.maps.Map | null>(null);
  const searchBoxRef = useRef<google.maps.places.SearchBox | null>(null);

  const clearCurrentMarker = () => {
    if (currentMarkerRef.current) {
      currentMarkerRef.current.setMap(null);
      currentMarkerRef.current = null;
    }
  };

  const createMarker = (position: google.maps.LatLngLiteral, title: string) => {
    if (mapRef.current) {
      clearCurrentMarker();

      const newMarker = new google.maps.Marker({
        position,
        map: mapRef.current,
        title,
        draggable: true,
      });

      newMarker.addListener('dragend', () => {
        const newLat = newMarker.getPosition()?.lat();
        const newLng = newMarker.getPosition()?.lng();

        if (newLat !== undefined && newLng !== undefined) {
          setCenter({ lat: newLat, lng: newLng });
          onLocationChange?.(newLat, newLng);
        }
      });

      currentMarkerRef.current = newMarker;
    }
  };

  useEffect(() => {
    if (defaultLocation) {
      setCenter(defaultLocation);
    }
  }, [defaultLocation]);

  const onLoad = (map: google.maps.Map) => {
    mapRef.current = map;

    // Initialize marker when map loads
    if (defaultLocation) {
      map.setCenter(defaultLocation);
      createMarker(defaultLocation, 'Default Location');
    }
  };

  const onUnmount = () => {
    clearCurrentMarker();
    mapRef.current = null;
  };

  const goToCurrentPosition = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        position => {
          const { latitude, longitude } = position.coords;
          const newCenter = { lat: latitude, lng: longitude };
          setCenter(newCenter);

          if (mapRef.current) {
            mapRef.current.setCenter(newCenter);
            mapRef.current.setZoom(15);
            createMarker(newCenter, 'Your Current Location');

            onLocationChange?.(latitude, longitude);
          }
        },
        error => {
          alert('Error getting user location: ' + error.message);
        },
        { enableHighAccuracy: true },
      );
    } else {
      alert('Geolocation is not supported by this browser.');
    }
  };

  const handlePlacesChanged = () => {
    if (searchBoxRef.current) {
      const places = searchBoxRef.current.getPlaces();
      if (places && places.length > 0) {
        const location = places[0].geometry?.location;
        if (location) {
          const lat = location.lat();
          const lng = location.lng();
          setCenter({ lat, lng });

          if (mapRef.current) {
            mapRef.current.setCenter({ lat, lng });
            createMarker(
              { lat, lng },
              places[0].formatted_address || 'Search Result',
            );
            onLocationChange?.(lat, lng);
          }
        }
      }
    }
  };

  const handleMapClick = (event: google.maps.MapMouseEvent) => {
    const lat = event.latLng?.lat();
    const lng = event.latLng?.lng();

    if (lat && lng && mapRef.current) {
      createMarker({ lat, lng }, 'Custom Marker');
      onLocationChange?.(lat, lng);
    }
  };

  return isLoaded ? (
    <>
      <div style={{ marginBottom: '10px', display: 'flex', gap: '10px' }}>
        <StandaloneSearchBox
          onLoad={searchBox => (searchBoxRef.current = searchBox)}
          onPlacesChanged={handlePlacesChanged}
        >
          <input
            type='text'
            placeholder='Search for a location'
            style={{
              width: '300px',
              padding: '8px',
              borderRadius: '4px',
              border: '1px solid #ccc',
            }}
          />
        </StandaloneSearchBox>
        <button
          onClick={goToCurrentPosition}
          style={{
            padding: '8px 16px',
            backgroundColor: '#007bff',
            color: '#fff',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
          }}
        >
          Back to Current Position
        </button>
      </div>
      <GoogleMap
        mapContainerStyle={containerStyle}
        center={center}
        zoom={10}
        onLoad={onLoad}
        onUnmount={onUnmount}
        onClick={handleMapClick}
      />
    </>
  ) : (
    <></>
  );
}

export default GoogleMapComponent;
