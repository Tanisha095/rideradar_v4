/**
 * Real OpenStreetMap road-network routing via OSRM (router.project-osrm.org).
 * Never fabricates straight-line routes when no road/pedestrian path exists.
 */

export type RoutedPath = {
  coordinates: [number, number][]; // [lat, lng] pairs for Leaflet
  distanceMeters: number;
  durationSeconds: number;
};

const routeCache = new Map<string, RoutedPath | null>();

async function queryOsrm(
  profile: "foot" | "driving",
  points: { lat: number; lng: number }[]
): Promise<RoutedPath | null> {
  if (points.length < 2) return null;
  const coordStr = points.map((p) => `${p.lng.toFixed(6)},${p.lat.toFixed(6)}`).join(";");
  const cacheKey = `${profile}:${coordStr}`;
  if (routeCache.has(cacheKey)) {
    return routeCache.get(cacheKey) ?? null;
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 6500);

  try {
    const url = `https://router.project-osrm.org/route/v1/${profile}/${coordStr}?overview=full&geometries=geojson`;
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) {
      routeCache.set(cacheKey, null);
      return null;
    }
    const json = (await res.json()) as {
      code?: string;
      routes?: {
        distance?: number;
        duration?: number;
        geometry?: { coordinates?: [number, number][] };
      }[];
    };

    const first = json.routes?.[0];
    const rawCoords = first?.geometry?.coordinates;
    if (
      json.code !== "Ok" ||
      !first ||
      !Array.isArray(rawCoords) ||
      rawCoords.length < 2
    ) {
      routeCache.set(cacheKey, null);
      return null;
    }

    const result: RoutedPath = {
      coordinates: rawCoords.map(([lng, lat]) => [lat, lng] as [number, number]),
      distanceMeters: Math.round(first.distance ?? 0),
      durationSeconds: Math.round(first.duration ?? 0),
    };
    routeCache.set(cacheKey, result);
    return result;
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}

export function fetchPedestrianRoute(
  from: { lat: number; lng: number },
  to: { lat: number; lng: number }
): Promise<RoutedPath | null> {
  return queryOsrm("foot", [from, to]);
}

export function fetchBusRoadRoute(
  stops: { lat: number; lng: number }[]
): Promise<RoutedPath | null> {
  // OSRM public demo supports up to ~25 waypoints cleanly
  return queryOsrm("driving", stops.slice(0, 25));
}

function haversineM(a: [number, number], b: [number, number]): number {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b[0] - a[0]);
  const dLng = toRad(b[1] - a[1]);
  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}

/**
 * Splits a road-aligned bus route polyline into completed vs remaining segments
 * at the bus's nearest matched vertex, and computes remaining road distance to targetStop.
 */
export function splitRouteAtBusAndStop(
  geometry: [number, number][],
  bus: { lat: number; lng: number },
  targetStop: { lat: number; lng: number }
): {
  completed: [number, number][];
  remaining: [number, number][];
  remainingToStopMeters: number;
  offRouteMeters: number;
} {
  if (geometry.length < 2) {
    return { completed: [], remaining: geometry, remainingToStopMeters: 0, offRouteMeters: Infinity };
  }

  let busIdx = 0;
  let busMinM = Infinity;
  let stopIdx = geometry.length - 1;
  let stopMinM = Infinity;

  const busPt: [number, number] = [bus.lat, bus.lng];
  const stopPt: [number, number] = [targetStop.lat, targetStop.lng];

  for (let i = 0; i < geometry.length; i++) {
    const db = haversineM(busPt, geometry[i]);
    if (db < busMinM) {
      busMinM = db;
      busIdx = i;
    }
    const ds = haversineM(stopPt, geometry[i]);
    if (ds < stopMinM) {
      stopMinM = ds;
      stopIdx = i;
    }
  }

  const completed = geometry.slice(0, busIdx + 1);
  const remaining = geometry.slice(busIdx);

  let remainingToStopMeters = 0;
  if (stopIdx > busIdx) {
    for (let i = busIdx; i < stopIdx; i++) {
      remainingToStopMeters += haversineM(geometry[i], geometry[i + 1]);
    }
  }

  return {
    completed,
    remaining,
    remainingToStopMeters: Math.round(remainingToStopMeters),
    offRouteMeters: Math.round(busMinM),
  };
}
