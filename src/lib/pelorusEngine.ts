/**
 * Faithful TypeScript adaptation of the original 2018 `ba5eem/logreader`
 * spatial projection, Haversine classification, compass conversion, and
 * MMSI prefix-sharded lookup algorithms (`lib.js` & `data/index.js`),
 * paired with a clearly separated Modernized ENU comparison implementation.
 *
 * Security note: Uses 100% safe synthetic/public maritime metadata.
 */

export interface LatLon {
  lat: number;
  lon: number;
}

export interface DecodedAisPacket {
  type: number;
  mmsi: string;
  lat: number;
  lon: number;
  sog?: number; // Speed over ground (knots)
  cog?: number; // Course over ground (degrees)
  hdg?: number; // True heading (degrees)
  status?: string;
  rawNmea: string;
  channel: 'A' | 'B';
  timestamp: number;
}

export type DistanceTier = 'distanceNear' | 'distanceMid' | 'distanceFar' | 'distance4';

export interface LegacyAisHudObject {
  mmsi: string;
  name: string;
  msgCount: number;
  isCoords: boolean;
  status: string | false;
  date: string;
  distanceInMiles: number;
  show: boolean;
  scl: number;
  hdg: string;
  lat: number;
  lon: number;
  x: number;
  z: number;
  distance: DistanceTier;
  prediction?: LatLon;
  speed?: number;
}

const EARTH_RADIUS_METERS = 6378137.0;
const HAVERSINE_EARTH_RADIUS_MILES = 3960; // Matches `haversine@1.1.0` default statute mile radius

/**
 * Exact match to `lib.precision` (`lib.js:340-343`)
 */
export function precision(num: number, digits: number): number {
  const factor = Math.pow(10, digits);
  return Math.round(num * factor) / factor;
}

/**
 * Statute-mile Haversine matching `haversine@1.1.0` (`{ unit: 'mile' }`)
 * verified against `test/test.js` (`R.startA` -> `R.endB` === `0.315`, `R.endG` === `1.668`).
 */
export function haversineMiles(start: LatLon, end: LatLon): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(end.lat - start.lat);
  const dLon = toRad(end.lon - start.lon);
  const lat1 = toRad(start.lat);
  const lat2 = toRad(end.lat);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return HAVERSINE_EARTH_RADIUS_MILES * c;
}

/**
 * Exact match to `_latLongToMerc` (`lib.js:14-26`)
 * Cylindrical Spherical Mercator projection in meters (EPSG:3857).
 */
export function latLongToMerc(latDeg: number, lonDeg: number): { x: number; y: number } {
  const lonRad = (lonDeg / 180.0) * Math.PI;
  const latRad = (latDeg / 180.0) * Math.PI;
  const xMeters = EARTH_RADIUS_METERS * lonRad;
  const yMeters = EARTH_RADIUS_METERS * Math.log((Math.sin(latRad) + 1) / Math.cos(latRad));
  return { x: xMeters, y: yMeters };
}

/**
 * Exact match to `transformPointToAR` (`lib.js:28-38`)
 * Verified against `test/test.js:323-342` to 10+ decimal places.
 * Negates Z so North (+y Mercator) maps to ViroReact / ARKit -Z forward axis.
 */
export function transformPointToAR(
  lat: number,
  lon: number,
  deviceLatitude: number,
  deviceLongitude: number
): { x: number; z: number } {
  const objPoint = latLongToMerc(lat, lon);
  const devicePoint = latLongToMerc(deviceLatitude, deviceLongitude);
  const objFinalPosZ = objPoint.y - devicePoint.y;
  const objFinalPosX = objPoint.x - devicePoint.x;
  return { x: objFinalPosX, z: -objFinalPosZ };
}

/**
 * Modernized reference comparison: Local East-North-Up (ENU) tangent plane
 * removing the `sec(latitude)` (~7.35% at 21.3°N Oahu) Mercator scale stretch.
 */
export function transformPointToENU(
  lat: number,
  lon: number,
  deviceLatitude: number,
  deviceLongitude: number
): { x: number; z: number } {
  const dLatRad = ((lat - deviceLatitude) * Math.PI) / 180.0;
  const dLonRad = ((lon - deviceLongitude) * Math.PI) / 180.0;
  const meanLatRad = (((lat + deviceLatitude) / 2) * Math.PI) / 180.0;
  const eastMeters = EARTH_RADIUS_METERS * dLonRad * Math.cos(meanLatRad);
  const northMeters = EARTH_RADIUS_METERS * dLatRad;
  return { x: eastMeters, z: -northMeters };
}

/**
 * Exact match to `colorCircle` (`lib.js:41-74`)
 */
export function colorCircle(device: LatLon, poi: LatLon): DistanceTier {
  const distance = haversineMiles(device, poi);
  if (distance < 1) return 'distanceNear';
  if (distance >= 1 && distance <= 2) return 'distanceMid';
  if (distance > 2 && distance <= 4) return 'distanceFar';
  return 'distance4';
}

/**
 * Exact match to `howFarAway` (`lib.js:76-96`)
 */
export function howFarAway(device: LatLon, poi: LatLon): number {
  return precision(haversineMiles(device, poi), 3);
}

/**
 * Exact match to `showDontShow` (`lib.js:98-118`)
 */
export function showDontShow(device: LatLon, poi: LatLon): boolean {
  return haversineMiles(device, poi) < 3;
}

/**
 * Exact match to `poiScaleSize` (`lib.js:120-158` on `master`)
 */
export function poiScaleSize(device: LatLon, poi: LatLon): number {
  const distance = haversineMiles(device, poi);
  if (distance < 0.2) return 10;
  if (distance < 0.4) return 20;
  if (distance > 0.4 && distance <= 0.9) return 50;
  if (distance > 0.9 && distance <= 1.5) return 140;
  if (distance > 1.5 && distance <= 3) return 200;
  if (distance > 3 && distance <= 5) return 400;
  if (distance > 5 && distance < 10) return 700;
  return 1000;
}

/**
 * Exact match to `toCompass` (`lib.js:161-164`)
 */
export function toCompass(degrees: number): string {
  const sectors = [
    'N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE',
    'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW', 'N'
  ];
  const normalized = ((degrees % 360) + 360) % 360;
  return sectors[Math.round(normalized / 11.25 / 2)];
}

/**
 * Exact match to `positionPrediction` (`lib.js:190-235`)
 * Preserves the original 2018 piecewise linear quadrant approximation
 * verified against `test/test.js:298-319`.
 */
export function positionPredictionLegacy(device: LatLon, heading: number): LatLon {
  const lat = device.lat;
  const lon = device.lon;
  let dn = 0;
  let de = 0;
  let n = 0;
  const R = EARTH_RADIUS_METERS;

  if (heading > 0 && heading <= 90) {
    n = heading;
    dn = 100 - n;
    de = 0 + n;
  }
  if (heading > 90 && heading <= 180) {
    n = heading / 3;
    dn = 0 - n;
    de = 100 - n;
  }
  if (heading > 180 && heading <= 270) {
    n = heading / 5;
    dn = 0 - n;
    de = -100 + n;
  }
  if (heading > 270 && heading <= 360) {
    n = heading / 7;
    dn = 0 + n;
    de = -100 + n;
  }

  const dLat = dn / R;
  const dLon = de / (R * Math.cos((Math.PI * lat) / 180));

  return {
    lat: lat + (dLat * 180) / Math.PI,
    lon: lon + (dLon * 180) / Math.PI,
  };
}

/**
 * Modernized trigonometric dead-reckoning along true heading & speed over `secondsAhead`.
 */
export function positionPredictionModern(
  vessel: LatLon,
  headingDeg: number,
  speedKnots = 10,
  secondsAhead = 60
): LatLon {
  const distanceMeters = speedKnots * 0.514444 * secondsAhead;
  const rad = (headingDeg * Math.PI) / 180;
  const dn = distanceMeters * Math.cos(rad);
  const de = distanceMeters * Math.sin(rad);
  const dLat = dn / EARTH_RADIUS_METERS;
  const dLon = de / (EARTH_RADIUS_METERS * Math.cos((Math.PI * vessel.lat) / 180));
  return {
    lat: vessel.lat + (dLat * 180) / Math.PI,
    lon: vessel.lon + (dLon * 180) / Math.PI,
  };
}

/**
 * Exact match to `geo.bearing` & `geo._makeCompass` (`lib.js:345-367`)
 */
export const geo = {
  bearing(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const toRad = (deg: number) => (deg * Math.PI) / 180;
    const toDeg = (rad: number) => (rad * 180) / Math.PI;
    const dLon = toRad(lng2 - lng1);
    const y = Math.sin(dLon) * Math.cos(toRad(lat2));
    const x =
      Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
      Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(dLon);
    const brng = toDeg(Math.atan2(y, x));
    return (brng + 360) % 360;
  },
  makeCompass(northInMeters: number, eastInMeters: number, observer: LatLon): LatLon {
    const dLat = northInMeters / EARTH_RADIUS_METERS;
    const dLon =
      eastInMeters / (EARTH_RADIUS_METERS * Math.cos((Math.PI * observer.lat) / 180));
    return {
      lat: observer.lat + (dLat * 180) / Math.PI,
      lon: observer.lon + (dLon * 180) / Math.PI,
    };
  },
};

/**
 * Verified shard metadata from `ba5eem/logreader/data/` (64,119 total records)
 * plus safe synthetic vessel registry entries for browser simulation.
 */
export interface MidShardStat {
  mid: string;
  country: string;
  records: number;
  bytes: number;
}

export const MID_SHARD_STATS: MidShardStat[] = [
  { mid: '235', country: 'United Kingdom', records: 1388, bytes: 128119 },
  { mid: '247', country: 'Italy', records: 1104, bytes: 101954 },
  { mid: '273', country: 'Russian Federation', records: 1986, bytes: 177308 },
  { mid: '311', country: 'Bahamas', records: 1108, bytes: 103472 },
  { mid: '366', country: 'United States (366)', records: 649, bytes: 58956 },
  { mid: '367', country: 'United States (367)', records: 1427, bytes: 128379 },
  { mid: '368', country: 'United States (368)', records: 161, bytes: 15392 },
  { mid: '369', country: 'United States (369)', records: 137, bytes: 13190 },
  { mid: '413', country: 'China', records: 1143, bytes: 103545 },
  { mid: '431', country: 'Japan', records: 1301, bytes: 113170 },
  { mid: '477', country: 'Hong Kong', records: 2553, bytes: 233617 },
  { mid: '525', country: 'Indonesia', records: 1368, bytes: 124353 },
  { mid: '538', country: 'Marshall Islands', records: 3410, bytes: 312049 },
  { mid: '636', country: 'Liberia', records: 3729, bytes: 342863 },
];

export const DEFAULT_MMSI_DB_RECORDS = 42655;
export const TOTAL_MMSI_DB_RECORDS = 64119;

const SYNTHETIC_MMSI_DIRECTORY: Record<string, string> = {
  '366900101': 'MV KAIMANA',
  '367400210': 'TUG MALAMA',
  '367800340': 'RV KILO MOANA II',
  '368120450': 'CATAMARAN HOKU',
  '538009112': 'PACIFIC HORIZON [MH]',
  '431200880': 'KAIYO MARU [JP]',
  '636019400': 'TRADEWIND CORAL [LR]',
  '993692030': 'HNL HARBOR BUOY',
  '993692044': 'SAFE WATER BEACON',
};

export function resolveMmsiShard(mmsi: string): {
  name: string;
  shardKey: string;
  comparisonsSavedPct: number;
  shardSize: number;
} {
  const prefix = mmsi.toString().substring(0, 3);
  const shard = MID_SHARD_STATS.find((s) => s.mid === prefix);
  const shardSize = shard ? shard.records : DEFAULT_MMSI_DB_RECORDS;
  const comparisonsSavedPct = precision((1 - shardSize / TOTAL_MMSI_DB_RECORDS) * 100, 1);
  return {
    name: SYNTHETIC_MMSI_DIRECTORY[mmsi] ?? `VESSEL ${mmsi}`,
    shardKey: shard ? `data/${shard.mid}.js (${shard.country})` : 'data/mmsiDB.js (Default)',
    comparisonsSavedPct,
    shardSize,
  };
}

export function isValidCoordinates(lat: number, lon: number): boolean {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lon) &&
    lat >= -90 &&
    lat <= 90 &&
    lon >= -180 &&
    lon <= 180
  );
}

/**
 * Faithful port of `makeAisObj` (`lib.js:244-305`), with a `mode` parameter
 * allowing live inspection of 2018 `lib.js` behavior vs. modernized behavior.
 */
export function makeAisObj(
  device: LatLon,
  elem: DecodedAisPacket,
  msgCount = 0,
  mode: 'legacy-2018' | 'modern-enu' = 'legacy-2018'
): LegacyAisHudObject {
  const { name } = resolveMmsiShard(elem.mmsi);
  const qLat = precision(elem.lat, 6);
  const qLon = precision(elem.lon, 6);

  const projected =
    mode === 'legacy-2018'
      ? transformPointToAR(qLat, qLon, device.lat, device.lon)
      : transformPointToENU(elem.lat, elem.lon, device.lat, device.lon);

  const state: LegacyAisHudObject = {
    mmsi: elem.mmsi,
    name,
    msgCount,
    isCoords: isValidCoordinates(elem.lat, elem.lon),
    status: elem.status ?? false,
    date: mode === 'legacy-2018' ? '1s' : new Date(elem.timestamp).toISOString(),
    distanceInMiles: howFarAway(device, elem),
    show: showDontShow(device, elem),
    scl: poiScaleSize(device, elem),
    hdg: elem.hdg !== undefined ? toCompass(elem.hdg) : 'N/A',
    lat: elem.lat,
    lon: elem.lon,
    x: precision(projected.x, 2),
    z: precision(projected.z, 2),
    distance: colorCircle(elem, device),
  };

  if (mode === 'legacy-2018') {
    // Reproduces the original `if (hdg) ... else if (sog)` behavior from `lib.js:289-299`
    if (elem.hdg !== undefined) {
      state.prediction = positionPredictionLegacy(elem, elem.hdg);
    } else if (elem.sog !== undefined) {
      state.speed = elem.sog;
    }
  } else {
    if (elem.hdg !== undefined) {
      state.prediction = positionPredictionModern(elem, elem.hdg, elem.sog ?? 8, 60);
    }
    if (elem.sog !== undefined) {
      state.speed = elem.sog;
    }
  }

  return state;
}
