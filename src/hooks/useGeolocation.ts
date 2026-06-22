"use client";

import { useCallback, useEffect, useState } from "react";
import type { LocationPoint } from "@/types/reminder";

interface GeolocationState {
  position: LocationPoint | null;
  accuracy: number | null;
  loading: boolean;
  error: string | null;
  supported: boolean;
  requestLocation: () => void;
}

interface GeolocationOptions {
  enabled?: boolean;
  watch?: boolean;
}

export function useGeolocation(options: GeolocationOptions = {}): GeolocationState {
  const { enabled = true, watch = true } = options;
  const [position, setPosition] = useState<LocationPoint | null>(null);
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState<string | null>(null);
  const supported = typeof navigator !== "undefined" && "geolocation" in navigator;

  const handleSuccess = useCallback((result: GeolocationPosition) => {
    setPosition({
      latitude: result.coords.latitude,
      longitude: result.coords.longitude,
    });
    setAccuracy(result.coords.accuracy);
    setError(null);
    setLoading(false);
  }, []);

  const handleError = useCallback((result: GeolocationPositionError) => {
    setError(result.message || "Unable to read current location.");
    setLoading(false);
  }, []);

  const requestLocation = useCallback(() => {
    if (!supported) {
      setError("Geolocation is not supported in this browser.");
      setLoading(false);
      return;
    }

    setLoading(true);
    navigator.geolocation.getCurrentPosition(handleSuccess, handleError, {
      enableHighAccuracy: false,
      maximumAge: 60000,
      timeout: 10000,
    });
  }, [handleError, handleSuccess, supported]);

  useEffect(() => {
    if (!enabled || !supported) {
      const timer = window.setTimeout(() => setLoading(false), 0);
      return () => window.clearTimeout(timer);
    }

    if (!watch) {
      const timer = window.setTimeout(requestLocation, 0);
      return () => window.clearTimeout(timer);
    }

    const timer = window.setTimeout(() => setLoading(true), 0);
    const watchId = navigator.geolocation.watchPosition(handleSuccess, handleError, {
      enableHighAccuracy: false,
      maximumAge: 60000,
      timeout: 15000,
    });

    return () => {
      window.clearTimeout(timer);
      navigator.geolocation.clearWatch(watchId);
    };
  }, [enabled, handleError, handleSuccess, requestLocation, supported, watch]);

  return {
    position,
    accuracy,
    loading,
    error,
    supported,
    requestLocation,
  };
}
