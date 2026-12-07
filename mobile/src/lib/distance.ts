import * as Location from 'expo-location';
import { useEffect, useState } from 'react';

export type Coordinate = { latitude: number; longitude: number };

/** Straight-line distance over the earth's surface. */
export function kilometres(from: Coordinate, to: Coordinate) {
  const radians = (degrees: number) => (degrees * Math.PI) / 180;
  const dLat = radians(to.latitude - from.latitude);
  const dLon = radians(to.longitude - from.longitude);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(radians(from.latitude)) * Math.cos(radians(to.latitude)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/** "800 m" below a kilometre, in steps of 100 m, else whole kilometres. */
export function formatKm(km: number) {
  return km < 0.95 ? `${Math.round(km * 10) * 100} m` : `${Math.round(km)} km`;
}

/**
 * Where the device is, but only when location access was already given; this never asks for it.
 * `enabled: false` skips the lookup, e.g. when a distance is already known.
 */
export function useDevicePosition(enabled = true) {
  const [position, setPosition] = useState<Coordinate | null>(null);
  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    Location.getForegroundPermissionsAsync()
      .then(async ({ granted }) => {
        if (!granted) return null;
        return (
          (await Location.getLastKnownPositionAsync()) ??
          (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }))
        );
      })
      .then((found) => {
        if (!cancelled && found) {
          setPosition({ latitude: found.coords.latitude, longitude: found.coords.longitude });
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [enabled]);
  return position;
}
