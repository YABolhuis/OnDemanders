import Constants, { ExecutionEnvironment } from 'expo-constants';
import * as Location from 'expo-location';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Platform, StyleSheet, useWindowDimensions } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE, type Region } from 'react-native-maps';

import { type Cluster, clusterPoints, type MapPoint, shouldOpen, zoomForSpan } from '@/lib/clusters';

import { EmbeddedGoogleMap } from './EmbeddedGoogleMap';
import { TaskPin } from './TaskPin';

export type ExploreMapHandle = {
  zoomIn: () => void;
  zoomOut: () => void;
  locate: () => void;
  /** Zooms in on one spot far enough that its pins stand apart. */
  focus: (latitude: number, longitude: number) => void;
};

export type ExploreMapProps = {
  onReady: (handle: ExploreMapHandle) => void;
  points: MapPoint[];
  /** A pin was tapped that can't be split up by zooming in further. */
  onOpen: (ids: string[]) => void;
};

/** The whole of the Netherlands. */
export const INITIAL_REGION: Region = {
  latitude: 52.2,
  longitude: 5.35,
  latitudeDelta: 3.6,
  longitudeDelta: 3.6,
};

const MIN_DELTA = 0.0005;
const MAX_DELTA = 90;
const FOCUS_DELTA = 0.01;

// Expo Go ships its own Google Maps key. A standalone Android build has none yet, and the native
// Google map crashes without one, so it shows a WebView map instead.
const nativeMapAvailable =
  Platform.OS !== 'android' || Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

export function ExploreMap(props: ExploreMapProps) {
  return nativeMapAvailable ? <NativeMap {...props} /> : <EmbeddedGoogleMap {...props} />;
}

function NativeMap({ onReady, points, onOpen }: ExploreMapProps) {
  const map = useRef<MapView>(null);
  const region = useRef<Region>(INITIAL_REGION);
  const { width } = useWindowDimensions();
  const [zoom, setZoom] = useState(() => zoomForSpan(INITIAL_REGION.longitudeDelta, width));
  const [hasLocation, setHasLocation] = useState(false);
  const clusters = useMemo(() => clusterPoints(points, Math.floor(zoom)), [points, zoom]);
  // Android snapshots custom markers; new ones must track changes until their SVG has drawn once.
  const signature = clusters.map((cluster) => cluster.key).join(',');
  const [drawn, setDrawn] = useState<string | null>(null);
  const tracking = drawn !== signature;

  useEffect(() => {
    Location.requestForegroundPermissionsAsync().then(({ granted }) => setHasLocation(granted));
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setDrawn(signature), 800);
    return () => clearTimeout(timer);
  }, [signature]);

  useEffect(() => {
    const zoomBy = (factor: number) => {
      const current = region.current;
      const delta = (value: number) => Math.min(MAX_DELTA, Math.max(MIN_DELTA, value * factor));
      map.current?.animateToRegion(
        {
          ...current,
          latitudeDelta: delta(current.latitudeDelta),
          longitudeDelta: delta(current.longitudeDelta),
        },
        250,
      );
    };

    onReady({
      zoomIn: () => zoomBy(0.5),
      zoomOut: () => zoomBy(2),
      focus: (latitude, longitude) =>
        map.current?.animateToRegion(
          { latitude, longitude, latitudeDelta: FOCUS_DELTA, longitudeDelta: FOCUS_DELTA },
          400,
        ),
      locate: async () => {
        const { granted } = await Location.requestForegroundPermissionsAsync();
        setHasLocation(granted);
        if (!granted) {
          return;
        }
        const position = await Location.getCurrentPositionAsync({});
        map.current?.animateToRegion(
          {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            latitudeDelta: 0.05,
            longitudeDelta: 0.05,
          },
          400,
        );
      },
    });
  }, [onReady]);

  const press = (cluster: Cluster) => {
    if (shouldOpen(cluster, zoom)) {
      onOpen(cluster.ids);
      return;
    }
    const { north, south, east, west } = cluster.bounds;
    map.current?.fitToCoordinates(
      [
        { latitude: north, longitude: west },
        { latitude: south, longitude: east },
      ],
      { edgePadding: { top: 120, right: 80, bottom: 120, left: 80 }, animated: true },
    );
  };

  return (
    <MapView
      ref={map}
      style={StyleSheet.absoluteFill}
      // Expo Go on iOS only ships Apple Maps; Google Maps there needs a development build with an API key.
      provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
      initialRegion={INITIAL_REGION}
      onRegionChangeComplete={(next) => {
        region.current = next;
        setZoom(zoomForSpan(next.longitudeDelta, width));
      }}
      showsUserLocation={hasLocation}
      showsMyLocationButton={false}
      showsCompass={false}
      toolbarEnabled={false}
      zoomControlEnabled={false}
    >
      {clusters.map((cluster) => (
        <Marker
          key={cluster.key}
          coordinate={cluster}
          anchor={{ x: 0.5, y: 1 }}
          tracksViewChanges={tracking}
          onPress={() => press(cluster)}
        >
          <TaskPin count={cluster.ids.length} />
        </Marker>
      ))}
    </MapView>
  );
}
