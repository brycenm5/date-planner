import { useEffect, useMemo } from 'react';
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
} from 'react-leaflet';
import L from 'leaflet';
import type { Restaurant } from '../types';

// Build a small inline SVG pin so we don't rely on Leaflet's default image
// assets (which break under bundlers). `selected` highlights the chosen spot.
function pinIcon(selected: boolean, matches: boolean) {
  const fill = selected ? '#C9914E' : matches ? '#B23A48' : '#8a8079';
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="30" height="42" viewBox="0 0 30 42">
      <path d="M15 0C6.7 0 0 6.7 0 15c0 10.5 15 27 15 27s15-16.5 15-27C30 6.7 23.3 0 15 0z" fill="${fill}"/>
      <circle cx="15" cy="15" r="6" fill="#fff"/>
    </svg>`;
  return L.divIcon({
    className: 'dp-pin',
    html: svg,
    iconSize: [30, 42],
    iconAnchor: [15, 42],
    popupAnchor: [0, -38],
  });
}

/** Recenters the map when the focus coordinate changes. */
function Recenter({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo([lat, lng], map.getZoom(), { duration: 0.6 });
  }, [lat, lng, map]);
  return null;
}

interface Props {
  center: { latitude: number; longitude: number };
  restaurants: Restaurant[];
  selectedId: string | null;
  onSelect: (r: Restaurant) => void;
}

export function RestaurantMap({
  center,
  restaurants,
  selectedId,
  onSelect,
}: Props) {
  const focus = useMemo(() => {
    const sel = restaurants.find((r) => r.id === selectedId);
    return sel
      ? { lat: sel.latitude, lng: sel.longitude }
      : { lat: center.latitude, lng: center.longitude };
  }, [center, restaurants, selectedId]);

  return (
    <MapContainer
      center={[center.latitude, center.longitude]}
      zoom={14}
      scrollWheelZoom={false}
      className="h-full w-full"
      style={{ minHeight: 320 }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Recenter lat={focus.lat} lng={focus.lng} />

      {restaurants.map((r) => (
        <Marker
          key={r.id}
          position={[r.latitude, r.longitude]}
          icon={pinIcon(r.id === selectedId, r.matchesPreferences)}
          eventHandlers={{ click: () => onSelect(r) }}
        >
          <Popup>
            <div className="min-w-[180px]">
              <p className="font-display text-base font-semibold text-ink">
                {r.name}
              </p>
              {r.address && (
                <p className="mt-1 text-xs text-muted">{r.address}</p>
              )}
              <p className="mt-1 text-xs text-muted">
                {r.distanceMiles} mi away
              </p>
              <button
                onClick={() => onSelect(r)}
                className="mt-2 w-full rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-white"
              >
                {r.id === selectedId ? 'Selected' : 'Choose this'}
              </button>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
