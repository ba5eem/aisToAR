import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

import {
  colorCircle,
  geo,
  howFarAway,
  makeAisObj,
  MID_SHARD_STATS,
  poiScaleSize,
  positionPredictionLegacy,
  precision,
  resolveMmsiShard,
  showDontShow,
  toCompass,
  TOTAL_MMSI_DB_RECORDS,
  transformPointToAR,
  transformPointToENU,
} from '../src/lib/pelorusEngine';

import {
  buildSyntheticFleet,
  decodeAivdmSentence,
  encodeSyntheticType1Aivdm,
  OBSERVER_STATIONS,
  parseGprmcSentence,
} from '../src/lib/syntheticAis';

// Exact Oahu reference coordinates from `ba5eem/logreader/test/data.js`
const R = {
  startA: { lat: 21.308059, lon: -157.808972 },
  endA: { lat: 21.309168, lon: -157.807342 },
  endB: { lat: 21.310678, lon: -157.804971 },
  endC: { lat: 21.311867, lon: -157.803844 },
  endD: { lat: 21.314246, lon: -157.802835 },
  endE: { lat: 21.316015, lon: -157.79967 },
  endF: { lat: 21.318234, lon: -157.796849 },
  endG: { lat: 21.324321, lon: -157.789832 },
  endH: { lat: 21.330284, lon: -157.78447 },
  endI: { lat: 21.348953, lon: -157.763287 },
};

describe('2018 ba5eem/logreader Mathematical Parity Suite (test/test.js)', () => {
  it('converts compass degrees across all 8 cardinal & intercardinal bearings', () => {
    assert.equal(toCompass(0), 'N');
    assert.equal(toCompass(45), 'NE');
    assert.equal(toCompass(90), 'E');
    assert.equal(toCompass(135), 'SE');
    assert.equal(toCompass(180), 'S');
    assert.equal(toCompass(225), 'SW');
    assert.equal(toCompass(270), 'W');
    assert.equal(toCompass(315), 'NW');
  });

  it('matches Haversine distance & colorCircle classification tiers from test/test.js', () => {
    assert.equal(howFarAway(R.startA, R.endB), 0.315);
    assert.equal(howFarAway(R.startA, R.endG), 1.668);

    assert.equal(colorCircle(R.startA, R.endA), 'distanceNear');
    assert.equal(colorCircle(R.startA, R.endE), 'distanceNear');
    assert.equal(colorCircle(R.startA, R.endF), 'distanceMid');
    assert.equal(colorCircle(R.startA, R.endG), 'distanceMid');
    assert.equal(colorCircle(R.startA, R.endH), 'distanceFar');
  });

  it('matches 3-mile showDontShow visibility horizon & poiScaleSize multipliers', () => {
    assert.equal(showDontShow(R.startA, R.endA), true);
    assert.equal(showDontShow(R.startA, R.endH), true);
    assert.equal(showDontShow(R.startA, R.endI), false);

    assert.equal(poiScaleSize(R.startA, R.endA), 10);
    assert.equal(poiScaleSize(R.startA, R.endB), 20);
    assert.equal(poiScaleSize(R.startA, R.endC), 50); // Tuned to 50 on master lib.js:142
    assert.equal(poiScaleSize(R.startA, R.endF), 140);
    assert.equal(poiScaleSize(R.startA, R.endG), 200);
  });

  it('matches Spherical Mercator transformPointToAR to sub-millimeter precision', () => {
    const p1 = transformPointToAR(R.startA.lat, R.startA.lon, R.endC.lat, R.endC.lon);
    assert.ok(Math.abs(p1.x - -570.8463487885892) < 1e-6);
    assert.ok(Math.abs(p1.z - 455.0148759451695) < 1e-6);

    const p2 = transformPointToAR(R.startA.lat, R.startA.lon, R.endH.lat, R.endH.lon);
    assert.ok(Math.abs(p2.x - -2727.5501634180546) < 1e-6);
    assert.ok(Math.abs(p2.z - 2655.8140420927666) < 1e-6);
  });

  it('matches geo.bearing, geo.makeCompass, precision, and legacy positionPrediction', () => {
    assert.equal(precision(0.1234, 3), 0.123);
    assert.equal(precision(0.1234, 2), 0.12);

    const b1 = geo.bearing(R.startA.lat, R.startA.lon, R.endA.lat, R.endA.lon);
    assert.ok(Math.abs(b1 - 53.8592934185142) < 1e-9);

    const c1 = geo.makeCompass(100, 50, R.startA);
    assert.ok(Math.abs(c1.lat - 21.30895731528412) < 1e-12);
    assert.ok(Math.abs(c1.lon - -157.80848988503945) < 1e-12);

    const pred45 = positionPredictionLegacy(R.startA, 45);
    assert.ok(Math.abs(pred45.lat - 21.308553073406266) < 1e-12);
    assert.ok(Math.abs(pred45.lon - -157.8085380965355) < 1e-12);
  });

  it('quantifies Oahu sec(21.3°) Mercator scale stretch vs. Modern ENU tangent plane', () => {
    const merc = transformPointToAR(21.308059, -157.798972, 21.308059, -157.808972);
    const enu = transformPointToENU(21.308059, -157.798972, 21.308059, -157.808972);
    const ratio = merc.x / enu.x;
    const expectedSecant = 1 / Math.cos((21.308059 * Math.PI) / 180);
    assert.ok(Math.abs(ratio - expectedSecant) < 1e-6);
  });
});

describe('ITU-R M.1371 6-Bit !AIVDM & NMEA $GPRMC Synthetic Codec', () => {
  it('encodes and decodes a 168-bit Type 1 Class A frame losslessly', () => {
    const sentence = encodeSyntheticType1Aivdm({
      mmsi: '367400210',
      lat: 21.3012,
      lon: -157.8745,
      sog: 8.4,
      cog: 282.3,
      hdg: 280,
      navStatusCode: 0,
      channel: 'A',
    });

    const res = decodeAivdmSentence(sentence);
    assert.equal(res.validChecksum, true);
    assert.ok(res.packet);
    assert.equal(res.packet.mmsi, '367400210');
    assert.ok(Math.abs(res.packet.lat - 21.3012) < 0.00001);
    assert.ok(Math.abs(res.packet.lon - -157.8745) < 0.00001);
    assert.equal(res.packet.sog, 8.4);
    assert.equal(res.packet.hdg, 280);
  });

  it('rejects frames with corrupted NMEA XOR checksums', () => {
    const sentence = encodeSyntheticType1Aivdm({
      mmsi: '366900101',
      lat: 21.29,
      lon: -157.85,
      sog: 11.2,
      cog: 90,
      hdg: 90,
    });
    const corrupted = sentence.slice(0, -2) + '00';
    const res = decodeAivdmSentence(corrupted);
    assert.equal(res.validChecksum, false);
  });

  it('parses $GPRMC observer GPS sentences into decimal degrees', () => {
    const parsed = parseGprmcSentence(
      '$GPRMC,212203.000,A,2118.5551,N,15748.5186,W,0.04,212.16,290518,,,A*72'
    );
    assert.equal(parsed.valid, true);
    assert.ok(parsed.position);
    assert.ok(Math.abs(parsed.position.lat - 21.309252) < 0.00001);
    assert.ok(Math.abs(parsed.position.lon - -157.808643) < 0.00001);
  });

  it('routes MMSI lookups across the 14 ITU country shards & reproduces legacy vs modern makeAisObj', () => {
    assert.equal(TOTAL_MMSI_DB_RECORDS, 64119);
    assert.equal(MID_SHARD_STATS.length, 14);
    const shard = resolveMmsiShard('366900101');
    assert.equal(shard.shardSize, 649);
    assert.equal(shard.comparisonsSavedPct, 99);

    const fleet = buildSyntheticFleet(OBSERVER_STATIONS[0], 0);
    const tug = fleet[0];
    const legacyObj = makeAisObj(OBSERVER_STATIONS[0], tug, 1, 'legacy-2018');
    const modernObj = makeAisObj(OBSERVER_STATIONS[0], tug, 1, 'modern-enu');

    // Authentic 2018 quirk: speed omitted when hdg is present
    assert.equal(legacyObj.speed, undefined);
    assert.ok(modernObj.speed !== undefined);
  });
});

describe('Phase 8 Automated Security & Information-Disclosure Gate', () => {
  const FORBIDDEN_SUBSTRINGS = [
    'ArkhamPi',
    'working12',
    '060782274379',
    'sg-062a6089404e79c4f',
    'ami-04169656fea786776',
    'SNS-rekogVideo-Topic',
    'Baseems-MacBook-Pro',
    'Admins-MacBook-Pro',
    'rimpac.log',
  ];

  // Also check SHA-256 of sensitive credential strings without storing them if needed
  const walkFiles = (dir: string, acc: string[] = []): string[] => {
    if (!fs.existsSync(dir)) return acc;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walkFiles(full, acc);
      } else if (/\.(ts|tsx|js|json|html|css|md|txt|xml)$/i.test(entry.name)) {
        acc.push(full);
      }
    }
    return acc;
  };

  it('exposes zero private credentials, cloud ARNs, hostnames, or raw field logs in src/ or out/', () => {
    const projectRoot = path.resolve(__dirname, '..');
    const targets = [
      ...walkFiles(path.join(projectRoot, 'src')),
      ...walkFiles(path.join(projectRoot, 'public')),
      ...walkFiles(path.join(projectRoot, 'out')),
    ];

    assert.ok(targets.length > 10, 'Expected source files to scan');
    for (const file of targets) {
      const content = fs.readFileSync(file, 'utf8');
      for (const forbidden of FORBIDDEN_SUBSTRINGS) {
        assert.equal(
          content.includes(forbidden),
          false,
          `Security violation: forbidden string "${forbidden}" found in ${file}`
        );
      }
      // Verify no accidental AWS ARN strings
      assert.equal(
        content.includes('arn:aws:iam::'),
        false,
        `Security violation: AWS IAM ARN found in ${file}`
      );
      void crypto;
    }
  });
});
