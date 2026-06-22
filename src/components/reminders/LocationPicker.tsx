"use client";

import { useEffect, useRef } from "react";
import { Crosshair, MapPin } from "lucide-react";
import { useGeolocation } from "@/hooks/useGeolocation";

interface LocationPickerProps {
  latitude: number | null;
  longitude: number | null;
  radius: number;
  onChange: (value: { latitude: number; longitude: number; radius: number }) => void;
}

type LeafletModule = typeof import("leaflet");
type LeafletMap = import("leaflet").Map;
type LeafletCircle = import("leaflet").Circle;
type LeafletCircleMarker = import("leaflet").CircleMarker;

const DEFAULT_CENTER: [number, number] = [39.8283, -98.5795];

export default function LocationPicker({ latitude, longitude, radius, onChange }: LocationPickerProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const markerRef = useRef<LeafletCircleMarker | null>(null);
  const circleRef = useRef<LeafletCircle | null>(null);
  const leafletRef = useRef<LeafletModule | null>(null);
  const geolocation = useGeolocation({ enabled: false, watch: false });

  useEffect(() => {
    let cancelled = false;

    async function setupMap() {
      if (!mapContainerRef.current || mapRef.current) {
        return;
      }

      const L = await import("leaflet");
      if (cancelled || !mapContainerRef.current) {
        return;
      }

      leafletRef.current = L;

      const selectedCenter: [number, number] =
        latitude != null && longitude != null ? [latitude, longitude] : DEFAULT_CENTER;

      const map = L.map(mapContainerRef.current, {
        center: selectedCenter,
        zoom: latitude != null && longitude != null ? 14 : 4,
        zoomControl: true,
      });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(map);

      map.on("click", (event) => {
        onChange({
          latitude: event.latlng.lat,
          longitude: event.latlng.lng,
          radius,
        });
      });

      mapRef.current = map;
    }

    setupMap();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const L = leafletRef.current;
    const map = mapRef.current;

    if (!L || !map || latitude == null || longitude == null) {
      return;
    }

    const point: [number, number] = [latitude, longitude];

    if (!markerRef.current) {
      markerRef.current = L.circleMarker(point, {
        radius: 8,
        color: "#67e8f9",
        fillColor: "#22d3ee",
        fillOpacity: 0.95,
        weight: 2,
      }).addTo(map);
    } else {
      markerRef.current.setLatLng(point);
    }

    if (!circleRef.current) {
      circleRef.current = L.circle(point, {
        radius,
        color: "#22d3ee",
        fillColor: "#22d3ee",
        fillOpacity: 0.12,
        weight: 1,
      }).addTo(map);
    } else {
      circleRef.current.setLatLng(point);
      circleRef.current.setRadius(radius);
    }

    //map.setView(point, Math.max(map.getZoom(), 14), { animate: true });
  }, [latitude, longitude, radius]);

  useEffect(() => {
    return () => {
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, []);

  function useCurrentLocation() {
    geolocation.requestLocation();
  }

  const lastPositionRef = useRef<string | null>(null);

useEffect(() => {
  if (!geolocation.position) return;

  const key =
    `${geolocation.position.latitude}-${geolocation.position.longitude}`;

  if (lastPositionRef.current === key) return;

  lastPositionRef.current = key;

  const position = geolocation.position;

  if (!position) return;

  window.setTimeout(() => {
    onChange({
      latitude: position.latitude,
      longitude: position.longitude,
      radius,
    });
  }, 0);
}, [geolocation.position]);

  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-lg border border-white/10">
        <div ref={mapContainerRef} className="h-72 w-full bg-zinc-950" />
      </div>

      <div className="grid gap-3 md:grid-cols-[1fr_auto]">
        <div className="rounded-lg border border-white/10 bg-white/5 p-3 text-sm text-[var(--app-muted)]">
          <div className="flex items-center gap-2 text-[var(--app-fg)]">
            <MapPin className="size-4 text-cyan-300" aria-hidden="true" />
            <span>Selected location</span>
          </div>
          <p className="mt-2">
            {latitude != null && longitude != null
              ? `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`
              : "No location selected"}
          </p>
        </div>

        <button type="button" onClick={useCurrentLocation} className="premium-button justify-center" title="Use current location">
          <Crosshair className="size-4" aria-hidden="true" />
          Use Current
        </button>
      </div>

      {geolocation.error && <p className="text-sm text-rose-300">{geolocation.error}</p>}
    </div>
  );
}
