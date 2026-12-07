/**
 * Specification-accurate ITU-R M.1371 Type 1 6-bit `!AIVDM` encoder & decoder
 * plus NMEA 0183 `$GPRMC` parser for safe, 100% synthetic browser demonstrations.
 *
 * Zero real captured harbor logs from the private repository are bundled.
 */

import { DecodedAisPacket, LatLon } from './pelorusEngine';

export interface BitSliceExplanation {
  field: string;
  bitRange: string;
  rawBits: string;
  decodedValue: string;
  colorToken: 'pelagic' | 'vermilion' | 'brass' | 'daisy';
}

function toUnsignedBits(value: number, width: number): string {
  const clamped = Math.max(0, Math.min((1 << width) - 1, Math.round(value)));
  return clamped.toString(2).padStart(width, '0');
}

function toSignedBits(value: number, width: number): string {
  const rounded = Math.round(value);
  if (rounded >= 0) {
    return rounded.toString(2).padStart(width, '0').slice(-width);
  }
  const twos = (Math.pow(2, width) + rounded).toString(2);
  return twos.padStart(width, '1').slice(-width);
}

function fromSignedBits(bits: string): number {
  if (bits[0] === '0') {
    return parseInt(bits, 2);
  }
  return parseInt(bits, 2) - Math.pow(2, bits.length);
}

export function sixBitValueToChar(val: number): string {
  const v = val & 0x3f;
  const ascii = v < 40 ? v + 48 : v + 56;
  return String.fromCharCode(ascii);
}

export function charToSixBitValue(ch: string): number {
  let v = ch.charCodeAt(0) - 48;
  if (v > 40) v -= 8;
  return v & 0x3f;
}

export function computeNmeaChecksum(bodyWithoutDelimiters: string): string {
  let xor = 0;
  for (let i = 0; i < bodyWithoutDelimiters.length; i++) {
    xor ^= bodyWithoutDelimiters.charCodeAt(i);
  }
  return xor.toString(16).toUpperCase().padStart(2, '0');
}

export interface SyntheticVesselSeed {
  mmsi: string;
  baseLat: number;
  baseLon: number;
  sog: number;
  cog: number;
  hdg: number;
  navStatusCode: number;
  navStatusLabel: string;
  channel: 'A' | 'B';
}

/**
 * Encodes a synthetic Class A Position Report (Message Type 1, 168 bits = 28 chars)
 * into a genuine ITU-R M.1371 `!AIVDM,1,1,,A,<payload>,0*<CRC>` sentence.
 */
export function encodeSyntheticType1Aivdm(seed: {
  mmsi: string;
  lat: number;
  lon: number;
  sog: number;
  cog: number;
  hdg?: number;
  navStatusCode?: number;
  channel?: 'A' | 'B';
}): string {
  const msgType = toUnsignedBits(1, 6); // 0..5
  const repeat = toUnsignedBits(0, 2); // 6..7
  const mmsiNum = parseInt(seed.mmsi, 10) || 366900101;
  const mmsiBits = mmsiNum.toString(2).padStart(30, '0').slice(-30); // 8..37
  const navStatus = toUnsignedBits(seed.navStatusCode ?? 0, 4); // 38..41
  const rot = toSignedBits(0, 8); // 42..49
  const sog = toUnsignedBits(Math.round(seed.sog * 10), 10); // 50..59
  const posAcc = '1'; // 60
  const lon10000 = Math.round(seed.lon * 600000);
  const lat10000 = Math.round(seed.lat * 600000);
  const lonBits = toSignedBits(lon10000, 28); // 61..88
  const latBits = toSignedBits(lat10000, 27); // 89..115
  const cog = toUnsignedBits(Math.round(((seed.cog % 360) + 360) % 360 * 10), 12); // 116..127
  const hdgVal = seed.hdg !== undefined ? Math.round(((seed.hdg % 360) + 360) % 360) : 511;
  const hdg = toUnsignedBits(hdgVal, 9); // 128..136
  const utcSec = toUnsignedBits(24, 6); // 137..142
  const maneuver = toUnsignedBits(0, 2); // 143..144
  const spare = '000'; // 145..147
  const raim = '0'; // 148
  const radio = toUnsignedBits(0, 19); // 149..167

  const bitStream =
    msgType +
    repeat +
    mmsiBits +
    navStatus +
    rot +
    sog +
    posAcc +
    lonBits +
    latBits +
    cog +
    hdg +
    utcSec +
    maneuver +
    spare +
    raim +
    radio;

  let payload = '';
  for (let i = 0; i < 168; i += 6) {
    const chunk = bitStream.slice(i, i + 6);
    payload += sixBitValueToChar(parseInt(chunk, 2));
  }

  const ch = seed.channel ?? 'A';
  const body = `AIVDM,1,1,,${ch},${payload},0`;
  const crc = computeNmeaChecksum(body);
  return `!${body}*${crc}`;
}

const NAV_STATUS_MAP: Record<number, string> = {
  0: 'under way using engine',
  1: 'at anchor',
  5: 'moored',
  8: 'under way sailing',
  15: 'undefined',
};

/**
 * Unpacks a single-sentence Type 1/2/3 `!AIVDM` NMEA frame in pure TypeScript,
 * verifying its XOR checksum and returning both structured fields and bit-level slices.
 */
export function decodeAivdmSentence(
  sentence: string,
  timestamp = Date.now()
): {
  validChecksum: boolean;
  expectedChecksum: string;
  packet?: DecodedAisPacket;
  bitSlices?: BitSliceExplanation[];
  payloadChars?: Array<{ char: string; ascii: number; sixBit: string }>;
} {
  const trimmed = sentence.trim();
  if (!trimmed.startsWith('!AIVDM')) {
    return { validChecksum: false, expectedChecksum: '00' };
  }

  const starIdx = trimmed.indexOf('*');
  if (starIdx === -1) {
    return { validChecksum: false, expectedChecksum: '00' };
  }

  const body = trimmed.slice(1, starIdx);
  const suppliedCrc = trimmed.slice(starIdx + 1, starIdx + 3).toUpperCase();
  const expectedChecksum = computeNmeaChecksum(body);
  const validChecksum = suppliedCrc === expectedChecksum;

  const parts = body.split(',');
  const channel = (parts[4] === 'B' ? 'B' : 'A') as 'A' | 'B';
  const payload = parts[5] ?? '';

  if (!validChecksum || payload.length < 28) {
    return { validChecksum, expectedChecksum };
  }

  let bits = '';
  const payloadChars: Array<{ char: string; ascii: number; sixBit: string }> = [];
  for (let i = 0; i < payload.length; i++) {
    const ch = payload[i];
    const six = charToSixBitValue(ch).toString(2).padStart(6, '0');
    bits += six;
    if (i < 8) {
      payloadChars.push({ char: ch, ascii: ch.charCodeAt(0), sixBit: six });
    }
  }

  const msgType = parseInt(bits.slice(0, 6), 2);
  const mmsi = String(parseInt(bits.slice(8, 38), 2)).padStart(9, '0');
  const navCode = parseInt(bits.slice(38, 42), 2);
  const sogRaw = parseInt(bits.slice(50, 60), 2);
  const lonRaw = fromSignedBits(bits.slice(61, 89));
  const latRaw = fromSignedBits(bits.slice(89, 116));
  const cogRaw = parseInt(bits.slice(116, 128), 2);
  const hdgRaw = parseInt(bits.slice(128, 137), 2);

  const lon = Number((lonRaw / 600000).toFixed(6));
  const lat = Number((latRaw / 600000).toFixed(6));
  const sog = sogRaw < 1023 ? Number((sogRaw / 10).toFixed(1)) : undefined;
  const cog = cogRaw < 3600 ? Number((cogRaw / 10).toFixed(1)) : undefined;
  const hdg = hdgRaw < 360 ? hdgRaw : undefined;
  const status = NAV_STATUS_MAP[navCode] ?? 'under way using engine';

  const bitSlices: BitSliceExplanation[] = [
    {
      field: 'Message Type',
      bitRange: '0–5 (6b)',
      rawBits: bits.slice(0, 6),
      decodedValue: `Type ${msgType} (Class A Position)`,
      colorToken: 'pelagic',
    },
    {
      field: 'MMSI Identifier',
      bitRange: '8–37 (30b)',
      rawBits: bits.slice(8, 38),
      decodedValue: mmsi,
      colorToken: 'vermilion',
    },
    {
      field: 'Nav Status',
      bitRange: '38–41 (4b)',
      rawBits: bits.slice(38, 42),
      decodedValue: `${navCode} (${status})`,
      colorToken: 'brass',
    },
    {
      field: 'Speed (SOG)',
      bitRange: '50–59 (10b)',
      rawBits: bits.slice(50, 60),
      decodedValue: sog !== undefined ? `${sog} kt` : 'N/A',
      colorToken: 'brass',
    },
    {
      field: 'Longitude',
      bitRange: '61–88 (28b signed)',
      rawBits: bits.slice(61, 89),
      decodedValue: `${lon}°`,
      colorToken: 'daisy',
    },
    {
      field: 'Latitude',
      bitRange: '89–115 (27b signed)',
      rawBits: bits.slice(89, 116),
      decodedValue: `${lat}°`,
      colorToken: 'daisy',
    },
    {
      field: 'True Heading',
      bitRange: '128–136 (9b)',
      rawBits: bits.slice(128, 137),
      decodedValue: hdg !== undefined ? `${hdg}°` : '511 (Not available)',
      colorToken: 'pelagic',
    },
  ];

  return {
    validChecksum,
    expectedChecksum,
    payloadChars,
    bitSlices,
    packet: {
      type: msgType,
      mmsi,
      lat,
      lon,
      sog,
      cog,
      hdg,
      status,
      rawNmea: trimmed,
      channel,
      timestamp,
    },
  };
}

/**
 * Parses a synthetic NMEA 0183 `$GPRMC` observer GPS sentence into decimal degrees.
 */
export function parseGprmcSentence(sentence: string): { valid: boolean; position?: LatLon } {
  const clean = sentence.trim();
  if (!clean.startsWith('$GPRMC')) return { valid: false };
  const star = clean.indexOf('*');
  const body = star > -1 ? clean.slice(1, star) : clean.slice(1);
  const fields = body.split(',');
  if (fields[2] !== 'A') return { valid: false };

  const rawLat = parseFloat(fields[3]);
  const ns = fields[4];
  const rawLon = parseFloat(fields[5]);
  const ew = fields[6];
  if (!Number.isFinite(rawLat) || !Number.isFinite(rawLon)) return { valid: false };

  const latDeg = Math.floor(rawLat / 100);
  const latMin = rawLat - latDeg * 100;
  let lat = latDeg + latMin / 60;
  if (ns === 'S') lat = -lat;

  const lonDeg = Math.floor(rawLon / 100);
  const lonMin = rawLon - lonDeg * 100;
  let lon = lonDeg + lonMin / 60;
  if (ew === 'W') lon = -lon;

  return { valid: true, position: { lat: Number(lat.toFixed(6)), lon: Number(lon.toFixed(6)) } };
}

export interface ObserverStation {
  id: string;
  label: string;
  locationNote: string;
  lat: number;
  lon: number;
  defaultAzimuth: number;
  gprmcSample: string;
}

export const OBSERVER_STATIONS: ObserverStation[] = [
  {
    id: 'sand-island',
    label: 'Sand Island Channel Lookout',
    locationNote: 'Primary harbor channel test station noted in Dec 2018 field logs — highest VHF AIS packet density.',
    lat: 21.3038,
    lon: -157.8784,
    defaultAzimuth: 155,
    gprmcSample: '$GPRMC,212203.000,A,2118.2280,N,15752.7040,W,0.02,155.00,201118,,,A*7E',
  },
  {
    id: 'magic-island',
    label: 'Ala Moana / Magic Island',
    locationNote: 'Coastal AR marker scale and 3-mile Haversine culling calibration range.',
    lat: 21.2825,
    lon: -157.8471,
    defaultAzimuth: 205,
    gprmcSample: '$GPRMC,194510.000,A,2116.9500,N,15750.8260,W,0.00,205.00,170518,,,A*73',
  },
  {
    id: 'uh-manoa-bench',
    label: 'Honolulu Bench Reference (test.js)',
    locationNote: 'Exact `R.startA` coordinate origin used across the July 2018 Mocha unit test suite.',
    lat: 21.308059,
    lon: -157.808972,
    defaultAzimuth: 54,
    gprmcSample: '$GPRMC,212203.000,A,2118.4835,N,15748.5383,W,0.04,054.00,110718,,,A*7A',
  },
  {
    id: 'lanai-lookout',
    label: 'Kalohi / Lanaʻi Field Station',
    locationNote: 'Inter-island channel vantage point documented in the November 2018 field setup runbook.',
    lat: 20.7392,
    lon: -156.9665,
    defaultAzimuth: 245,
    gprmcSample: '$GPRMC,181500.000,A,2044.3520,N,15657.9900,W,0.00,245.00,141118,,,A*71',
  },
];

/**
 * Generates deterministic synthetic fleet trajectories relative to a chosen observer station
 * so every station has realistic near (<1 mi), mid (1-2 mi), far (2-3 mi), and culled (>3 mi) traffic.
 */
export function buildSyntheticFleet(station: ObserverStation, elapsedSeconds: number): DecodedAisPacket[] {
  // Offsets in degrees (~69 mi per deg lat, ~64.4 mi per deg lon at 21°N)
  const definitions: Array<{
    mmsi: string;
    dLat: number;
    dLon: number;
    sog: number;
    cog: number;
    hdg?: number;
    navStatusCode: number;
    channel: 'A' | 'B';
  }> = [
    {
      // ~0.48 mi out — distanceNear (vermilion), scl 50
      mmsi: '367400210', // TUG MALAMA
      dLat: -0.0048,
      dLon: 0.0046,
      sog: 7.4,
      cog: 282,
      hdg: 280,
      navStatusCode: 0,
      channel: 'A',
    },
    {
      // ~0.26 mi channel buoy — moored/aid, scl 20
      mmsi: '993692030', // HNL HARBOR BUOY
      dLat: -0.0031,
      dLon: -0.0018,
      sog: 0.0,
      cog: 0,
      hdg: undefined, // Exercises the `else if (sog)` branch in `lib.js`!
      navStatusCode: 5,
      channel: 'B',
    },
    {
      // ~1.32 mi out — distanceMid (brass), scl 140
      mmsi: '366900101', // MV KAIMANA
      dLat: -0.0155,
      dLon: 0.0112,
      sog: 11.8,
      cog: 112,
      hdg: 110,
      navStatusCode: 0,
      channel: 'A',
    },
    {
      // ~1.85 mi out — distanceMid (brass), scl 200
      mmsi: '368120450', // CATAMARAN HOKU
      dLat: -0.0218,
      dLon: -0.0145,
      sog: 9.2,
      cog: 64,
      hdg: 62,
      navStatusCode: 8,
      channel: 'B',
    },
    {
      // ~2.55 mi out — distanceFar (pelagic), scl 200 (still < 3 mi so show: true)
      mmsi: '538009112', // PACIFIC HORIZON [MH]
      dLat: -0.0325,
      dLon: 0.0185,
      sog: 14.6,
      cog: 295,
      hdg: 294,
      navStatusCode: 0,
      channel: 'A',
    },
    {
      // ~3.65 mi out — distanceFar, but > 3.0 mi so `showDontShow` returns `false`!
      mmsi: '636019400', // TRADEWIND CORAL [LR]
      dLat: -0.0465,
      dLon: -0.0265,
      sog: 16.2,
      cog: 98,
      hdg: 98,
      navStatusCode: 0,
      channel: 'B',
    },
  ];

  return definitions.map((def, idx) => {
    const rad = (def.cog * Math.PI) / 180;
    // Smooth continuous harmonic transit around each vessel's harbor station
    const phase = Math.sin(((elapsedSeconds + idx * 17) / 48) * Math.PI * 2) * 58;
    const metersMoved = def.sog * 0.514444 * phase;
    const moveLat = ((metersMoved * Math.cos(rad)) / 6378137) * (180 / Math.PI);
    const moveLon =
      ((metersMoved * Math.sin(rad)) /
        (6378137 * Math.cos((station.lat * Math.PI) / 180))) *
      (180 / Math.PI);

    const lat = Number((station.lat + def.dLat + moveLat).toFixed(6));
    const lon = Number((station.lon + def.dLon + moveLon).toFixed(6));

    const nmea = encodeSyntheticType1Aivdm({
      mmsi: def.mmsi,
      lat,
      lon,
      sog: def.sog,
      cog: def.cog,
      hdg: def.hdg,
      navStatusCode: def.navStatusCode,
      channel: def.channel,
    });

    const deterministicTs = Math.round(1542758400000 + elapsedSeconds * 1000 - idx * 400);
    const decoded = decodeAivdmSentence(nmea, deterministicTs);
    return decoded.packet!;
  });
}
