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

function project(latitude: number, longitude: number, zoom: number) {
  const scale = 256 * 2 ** zoom;
  const sin = Math.sin((latitude * Math.PI) / 180);
  return {
    x: ((longitude + 180) / 360) * scale,
    y: (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * scale,
  };
}

/** Groups the points that would overlap at this web-map zoom level. */
export function clusterPoints(points: MapPoint[], zoom: number): Cluster[] {
  const projected = points.map((point) => ({ point, ...project(point.latitude, point.longitude, zoom) }));
  const taken = new Set<string>();
  const clusters: Cluster[] = [];

  for (const seed of projected) {
    if (taken.has(seed.point.id)) continue;
    const members = projected.filter(
      (other) => !taken.has(other.point.id) && Math.hypot(other.x - seed.x, other.y - seed.y) <= RADIUS_PX,
    );
    members.forEach((member) => taken.add(member.point.id));
    const latitudes = members.map((member) => member.point.latitude);
    const longitudes = members.map((member) => member.point.longitude);
    clusters.push({
      key: members.map((member) => member.point.id).join('|'),
      ids: members.map((member) => member.point.id),
      latitude: latitudes.reduce((sum, value) => sum + value, 0) / members.length,
      longitude: longitudes.reduce((sum, value) => sum + value, 0) / members.length,
      bounds: {
        north: Math.max(...latitudes),
        south: Math.min(...latitudes),
        east: Math.max(...longitudes),
        west: Math.min(...longitudes),
      },
    });
  }
  return clusters;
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
