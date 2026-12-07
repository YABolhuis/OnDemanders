import type { User } from '@supabase/supabase-js';
import * as Location from 'expo-location';

import type { Coordinate } from '@/lib/distance';
import { useSession } from '@/lib/session';
import { supabase } from '@/lib/supabase';

export type HomeLocation = Coordinate & { label: string };

export const RADIUS_OPTIONS = [5, 10, 25, 50, 100];
export const DEFAULT_RADIUS_KM = 25;

/** What the profile editor stores in the user's Supabase metadata. */
type PreferenceMetadata = {
  home_location?: HomeLocation | null;
  task_radius_km?: number;
};

function isHome(value: unknown): value is HomeLocation {
  const home = value as HomeLocation | null | undefined;
  return (
    typeof home?.latitude === 'number' &&
    typeof home.longitude === 'number' &&
    typeof home.label === 'string'
  );
}

export function preferencesFor(user: User | null | undefined) {
  const { home_location, task_radius_km } = (user?.user_metadata ?? {}) as PreferenceMetadata;
  return {
    home: isHome(home_location) ? home_location : null,
    radiusKm:
      typeof task_radius_km === 'number' && task_radius_km > 0 ? task_radius_km : DEFAULT_RADIUS_KM,
  };
}

export function usePreferences() {
  const { session } = useSession();
  return preferencesFor(session?.user);
}

/** Supabase reports the updated user afterwards, so every screen picks up the change. */
export async function savePreferences(home: HomeLocation | null, radiusKm: number) {
  const data: PreferenceMetadata = { home_location: home, task_radius_km: radiusKm };
  const { error } = await supabase.auth.updateUser({ data });
  if (!error) return null;
  console.warn('Saving preferences failed', error);
  return "Your settings couldn't be saved. Check your connection and try again.";
}

/** Android's geocoder only works once location access is given. */
async function ensureLocationAccess() {
  const { granted } = await Location.requestForegroundPermissionsAsync();
  return granted;
}

/** "Hoofdstraat 1, Warffum" style, or the bare town when there is no street. */
async function placeName(coordinate: Coordinate) {
  try {
    const [address] = await Location.reverseGeocodeAsync(coordinate);
    if (!address) return null;
    const street = [address.street, address.streetNumber].filter(Boolean).join(' ');
    const town = address.city ?? address.subregion ?? address.region;
    return [street, town].filter(Boolean).join(', ') || address.name || null;
  } catch {
    return null;
  }
}

export type LocationResult = { home: HomeLocation } | { error: string };

export async function homeFromAddress(address: string): Promise<LocationResult> {
  if (!(await ensureLocationAccess())) {
    return { error: 'Allow location access to look up addresses.' };
  }
  try {
    const [found] = await Location.geocodeAsync(address);
    if (!found) return { error: `We couldn't find "${address}". Try adding the town.` };
    const coordinate = { latitude: found.latitude, longitude: found.longitude };
    return { home: { ...coordinate, label: (await placeName(coordinate)) ?? address } };
  } catch (error) {
    console.warn('Geocoding failed', error);
    return { error: "The address couldn't be looked up. Check your connection and try again." };
  }
}

export async function homeFromCurrentLocation(): Promise<LocationResult> {
  if (!(await ensureLocationAccess())) {
    return { error: 'Allow location access to use your current location.' };
  }
  try {
    // Balanced accuracy relies on network location, which emulators and some devices lack.
    const position =
      (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High }).catch(
        () => null,
      )) ?? (await Location.getLastKnownPositionAsync());
    if (!position) throw new Error('No position');
    const coordinate = { latitude: position.coords.latitude, longitude: position.coords.longitude };
    return { home: { ...coordinate, label: (await placeName(coordinate)) ?? 'Current location' } };
  } catch (error) {
    console.warn('Getting the current location failed', error);
    return { error: "Your location couldn't be found. Check that location is turned on." };
  }
}
