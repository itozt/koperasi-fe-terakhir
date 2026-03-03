'use client';
import React, { useCallback, useEffect, useState } from 'react';
import { FiRefreshCw } from 'react-icons/fi';
import Map, {
  AttributionControl,
  Marker,
  NavigationControl,
  Popup,
  ViewState,
} from 'react-map-gl/maplibre';

import 'maplibre-gl/dist/maplibre-gl.css';

import Skeleton from '@/components/Skeleton';

export const MAPTILER_API_KEY = process.env.NEXT_PUBLIC_MAPTILER_API_KEY || '';
export const CONFIG = {
  MAP_CENTER: [117.92, -2.56] as [number, number],
  MAP_ZOOM: 5,
  MIN_ZOOM: 4,
  MAX_ZOOM: 14,
  INDONESIA_EXTENT: [92.0, -11, 141.0, 9.5] as [number, number, number, number],
  STYLE_URL: `https://api.maptiler.com/maps/basic-v2/style.json?key=${MAPTILER_API_KEY}`,
};

const DEFAULT_VIEW_STATE: ViewState = {
  longitude: CONFIG.MAP_CENTER[0],
  latitude: CONFIG.MAP_CENTER[1],
  zoom: CONFIG.MAP_ZOOM,
  bearing: 0,
  pitch: 0,
  padding: { top: 0, bottom: 0, left: 0, right: 0 },
};

const MapPartComponent = () => {
  const [userLocation, setUserLocation] = useState<[number, number] | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [geoError, setGeoError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [viewState, setViewState] = useState<ViewState>(DEFAULT_VIEW_STATE);

  const MAP_HEIGHT = 315;

  // Helper: Get user location
  const getUserLocation = useCallback(() => {
    setLoading(true);
    setGeoError('');
    if (typeof window !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        position => {
          const loc: [number, number] = [
            position.coords.longitude,
            position.coords.latitude,
          ];
          setUserLocation(loc);
          setViewState(vs => ({
            ...vs,
            longitude: loc[0],
            latitude: loc[1],
            zoom: CONFIG.MAP_ZOOM,
          }));
          setLoading(false);
        },
        () => {
          setGeoError(
            'Unable to access your location. Please enable location permissions.',
          );
          setUserLocation(null);
          setViewState(DEFAULT_VIEW_STATE);
          setLoading(false);
        },
      );
    } else {
      setGeoError('Geolocation is not supported by your browser.');
      setUserLocation(null);
      setViewState(DEFAULT_VIEW_STATE);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    getUserLocation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reloadKey]);

  // Only update view state after the map movement ends (avoid infinite update)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleMoveEnd = (_evt: any) => {
    // Optionally, if you want to store new viewState:
    // setViewState(evt.viewState)
    // But for most profile maps, no need to update unless user location changes.
  };

  // Reload Button
  const reloadMap = () => setReloadKey(k => k + 1);

  // Center of map: user location or default
  const center = userLocation || CONFIG.MAP_CENTER;

  return (
    <div className='relative w-full'>
      {/* Card Header */}

      <button
        type='button'
        onClick={reloadMap}
        className='ml-2 p-2 rounded-full bg-primary text-white hover:bg-primary/80 focus:outline-none transition flex items-center justify-center absolute top-4 right-4 z-10'
        aria-label='Reload Map'
        style={{ minWidth: 40, minHeight: 40 }}
        title='Reload map and location'
      >
        <FiRefreshCw size={22} />
      </button>
      {/* Map container */}
      <div
        className='rounded-3xl overflow-hidden shadow-md w-full'
        aria-label='Map showing your location'
        style={{
          position: 'relative',
          width: '100%',
          minHeight: `${MAP_HEIGHT}px`,
          height: `${MAP_HEIGHT}px`,
        }}
      >
        {loading ? (
          <Skeleton className='h-[315px] w-full' />
        ) : geoError ? (
          <div className='flex flex-col items-center justify-center h-[315px] bg-neutral-100'>
            <span className='text-red-600 text-base font-medium mb-2'>
              {geoError}
            </span>
            <button
              className='mt-2 px-5 py-2 rounded-full bg-primary text-white font-medium hover:bg-primary/80 transition'
              onClick={reloadMap}
              aria-label='Retry geolocation'
              style={{ minWidth: 40, minHeight: 40 }}
            >
              Retry
            </button>
          </div>
        ) : (
          <Map
            key={reloadKey}
            initialViewState={viewState}
            // onMove={evt => setViewState(evt.viewState)} // Dihilangkan: Tidak perlu update tiap frame!
            onMoveEnd={handleMoveEnd}
            minZoom={CONFIG.MIN_ZOOM}
            maxZoom={CONFIG.MAX_ZOOM}
            style={{
              width: '100%',
              height: `${MAP_HEIGHT}px`,
              borderRadius: '24px',
            }}
            mapStyle={CONFIG.STYLE_URL}
            attributionControl={false}
            aria-label='MapTiler map showing your location'
          >
            <AttributionControl compact position='bottom-right' />
            <NavigationControl showZoom showCompass position='top-left' />
            <Marker longitude={center[0]} latitude={center[1]}>
              <div
                className='rounded-full bg-primary shadow-lg border-2 border-white w-5 h-5 flex items-center justify-center'
                aria-label='Marker: your location'
              />
            </Marker>
            <Popup
              longitude={center[0]}
              latitude={center[1]}
              closeButton={false}
              closeOnClick={false}
              anchor='top'
              offset={12}
              focusAfterOpen={false}
            >
              <span className='text-base font-medium'>
                {userLocation ? 'Your location' : 'Default location'}
              </span>
            </Popup>
          </Map>
        )}
      </div>
    </div>
  );
};

export default MapPartComponent;
