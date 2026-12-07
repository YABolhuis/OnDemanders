export type MapPoint = { id: string; latitude: number; longitude: number };

export type Bounds = { north: number; south: number; east: number; west: number };

export type Cluster = {
  /** The ids of the points in it, joined, so a cluster keeps its key while it doesn't change. */
  key: string;
  ids: string[];
  latitude: number;
  longitude: number;
  bounds: Bounds;
};

/** Pins closer together than this on screen merge into one. About one pin width plus a margin. */
const RADIUS_PX = 56;

/** From this zoom level on, a tap opens the tasks instead of zooming further. */
export const OPEN_ZOOM = 16;

/** Web-map pixel position at this zoom level, as used by map tiles of 256 pixels. */
export function project(latitude: number, longitude: number, zoom: number) {
  const scale = 256 * 2 ** zoom;
  const sin = Math.sin((latitude * Math.PI) / 180);
  return {
    x: ((longitude + 180) / 360) * scale,
    y: (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * scale,
  };
}

type Group = { members: MapPoint[]; x: number; y: number };

/**
 * Groups the points that would overlap at this web-map zoom level by merging the two closest groups
 * until none are within `RADIUS_PX`, so the result doesn't depend on the order of the points. That
 * is cubic in the number of points, which is fine for a few hundred pins.
 */
export function clusterPoints(points: MapPoint[], zoom: number): Cluster[] {
  const groups: Group[] = points.map((point) => ({
    members: [point],
    ...project(point.latitude, point.longitude, zoom),
  }));

  for (;;) {
    let closest: [number, number] | null = null;
    let best = RADIUS_PX;
    for (let a = 0; a < groups.length; a += 1) {
      for (let b = a + 1; b < groups.length; b += 1) {
        const distance = Math.hypot(groups[a].x - groups[b].x, groups[a].y - groups[b].y);
        if (distance <= best) {
          best = distance;
          closest = [a, b];
        }
      }
    }
    if (!closest) break;
    const [a, b] = closest;
    const [first, second] = [groups[a], groups[b]];
    const total = first.members.length + second.members.length;
    groups[a] = {
      members: [...first.members, ...second.members],
      x: (first.x * first.members.length + second.x * second.members.length) / total,
      y: (first.y * first.members.length + second.y * second.members.length) / total,
    };
    groups.splice(b, 1);
  }

  return groups.map(({ members }) => {
    const ids = members.map((member) => member.id).sort();
    const latitudes = members.map((member) => member.latitude);
    const longitudes = members.map((member) => member.longitude);
    return {
      key: ids.join('|'),
      ids,
      latitude: latitudes.reduce((sum, value) => sum + value, 0) / members.length,
      longitude: longitudes.reduce((sum, value) => sum + value, 0) / members.length,
      bounds: {
        north: Math.max(...latitudes),
        south: Math.min(...latitudes),
        east: Math.max(...longitudes),
        west: Math.min(...longitudes),
      },
    };
  });
}

/** True when zooming in can't pull the cluster apart any further, so a tap should show its tasks. */
export function shouldOpen(cluster: Cluster, zoom: number) {
  const { north, south, east, west } = cluster.bounds;
  return cluster.ids.length === 1 || zoom >= OPEN_ZOOM || (north - south < 0.0003 && east - west < 0.0003);
}

/** The zoom level a map region with this longitude span shows at this width in points. */
export function zoomForSpan(longitudeDelta: number, width: number) {
  return Math.log2((360 * width) / (256 * longitudeDelta));
}
