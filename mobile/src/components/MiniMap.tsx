import { type ReactNode, useState } from 'react';
import { Image, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { project } from '@/lib/clusters';
import type { Coordinate } from '@/lib/distance';
import { colors, fonts } from '@/theme';

import { PIN_HEIGHT, PIN_WIDTH, TaskPin } from './TaskPin';

const TILE = 256;
const ZOOM = 15;

function tileUrl(x: number, y: number) {
  return `https://mt${(x + y) % 4}.google.com/vt/lyrs=m&hl=nl&scale=2&x=${x}&y=${y}&z=${ZOOM}`;
}

/**
 * A still map centred on one spot, drawn from Google's map tiles so it needs no Maps SDK key or
 * WebView. It doesn't pan or zoom; `children` are laid over it.
 */
export function MiniMap({
  coordinate,
  style,
  children,
}: {
  coordinate: Coordinate;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}) {
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const center = project(coordinate.latitude, coordinate.longitude, ZOOM);

  const tiles: { x: number; y: number; left: number; top: number }[] = [];
  if (size) {
    const left = center.x - size.width / 2;
    const top = center.y - size.height / 2;
    for (let x = Math.floor(left / TILE); x <= Math.floor((left + size.width) / TILE); x += 1) {
      for (let y = Math.floor(top / TILE); y <= Math.floor((top + size.height) / TILE); y += 1) {
        tiles.push({ x, y, left: x * TILE - left, top: y * TILE - top });
      }
    }
  }

  return (
    <View
      style={[styles.map, style]}
      onLayout={(event) => setSize(event.nativeEvent.layout)}
      accessibilityRole="image"
      accessibilityLabel="Map of the task location"
    >
      {tiles.map((tile) => (
        <Image
          key={`${tile.x}-${tile.y}`}
          source={{ uri: tileUrl(tile.x, tile.y) }}
          style={[styles.tile, { left: tile.left, top: tile.top }]}
        />
      ))}
      {size && (
        <View style={[styles.pin, { left: size.width / 2 - PIN_WIDTH / 2, top: size.height / 2 - PIN_HEIGHT }]}>
          <TaskPin />
        </View>
      )}
      <Text style={styles.attribution}>Kaartgegevens © Google</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  map: {
    overflow: 'hidden',
    backgroundColor: '#E5E3DF',
  },
  tile: {
    position: 'absolute',
    width: TILE,
    height: TILE,
  },
  pin: {
    position: 'absolute',
  },
  attribution: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    paddingHorizontal: 4,
    fontFamily: fonts.body,
    fontSize: 9,
    color: colors.inkSoft,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
  },
});
