/**
 * Verified historical, architectural, and evolutionary records derived directly
 * from `ba5eem/logreader` (425 commits across `master`, `rpi`, `workshop`).
 *
 * Security & Privacy: All sensitive credentials, cloud account IDs, internal
 * meeting notes, and raw captured logs have been excluded per Phase 8 audit.
 */

export interface CommitMilestone {
  sha: string;
  date: string;
  branch: 'master' | 'rpi' | 'workshop';
  title: string;
  filesTouched: string[];
  summary: string;
  engineeringLesson: string;
}

export const COMMIT_MILESTONES: CommitMilestone[] = [
  {
    sha: 'b917d1b',
    date: '2018-04-16',
    branch: 'master',
    title: 'Repository Genesis & Day-1 Harbor Log Parser',
    filesTouched: ['README.md', 'index.js', 'lib.js', 'decoded.log'],
    summary:
      'Initialized `logreader` to parse a static text dump (`decoded.log`) of Honolulu Harbor AIS contacts. Within two hours, replaced a 3-line Python prototype (`6154ed8:main.py`) with a Node.js parser (`016dbac`, `b77b798`) that solved column-swapped latitude/longitude fields by matching Oahu integer degree signatures (`21°N`, `-157°W`, `-158°W`). Also learned the classic Day-1 Git lesson: accidentally committing 339 `node_modules` files before immediately adding `.gitignore` (`6dfd1f7`).',
    engineeringLesson:
      'Real-world sensor exports violate clean textbook schemas on Day 1; ship a working parser first, then replace fragile text heuristics with binary protocol decoding.',
  },
  {
    sha: 'd63e998',
    date: '2018-05-01',
    branch: 'master',
    title: 'Haversine Range Filtering & Express Marker API',
    filesTouched: ['distance.js', 'server.js', 'helpers.js'],
    summary:
      'Built the first HTTP JSON endpoint on port 9000 serving projected `(x, z)` meter coordinates and Haversine distance color tiers (`distanceNear`, `distanceMid`, `distanceFar`) to a mobile ViroReact Augmented Reality prototype, introducing a 3-mile horizon cutoff to prevent screen clutter.',
    engineeringLesson:
      'In outdoor AR, unfiltered geospatial data overwhelms human vision; spatial culling is a UX requirement as much as a rendering optimization.',
  },
  {
    sha: 'cbee5a2',
    date: '2018-05-16',
    branch: 'master',
    title: 'Transition from Static Files to Live VHF Serial Streams',
    filesTouched: ['serialReader.js', 'aisdecoded.js', 'workingTest.js', 'testForAr.js'],
    summary:
      'Replaced pre-decoded text files with live ITU-R M.1371 `!AIVDM` 6-bit payload decoding (`ais-decoder-ts`) over USB serial (`serialport`), followed days later by NMEA 0183 `$GPRMC` GPS serial parsing (`7cad23c`, May 28) and integration of the dual-channel dAISy VHF marine AIS receiver (`43d16af`, May 29).',
    engineeringLesson:
      'Hardware streams arrive asynchronously and out-of-band from HTTP requests; coupling `port.on("data")` inside an Express route handler leaks listeners and locks USB descriptors.',
  },
  {
    sha: '751ea59',
    date: '2018-06-01',
    branch: 'master',
    title: 'Architectural Consolidation into AIS_Decoder.js & lib.js',
    filesTouched: ['AIS_Decoder.js', 'lib.js', 'constants.js', 'archive/*'],
    summary:
      'Archived 15 exploratory scripts into `archive/` and unified the production middleware around `AIS_Decoder.js` (USB port auto-discovery, decoupled serial buffer ingestion, `POST /` observer coordinate endpoint) and `lib.js` (`makeAisObj` factory, Spherical Mercator `_latLongToMerc`, 16-wind `toCompass`, and `poiScaleSize`).',
    engineeringLesson:
      'Separating pure coordinate/math helpers (`lib.js`) from hardware I/O (`AIS_Decoder.js`) made deterministic unit testing possible a month later.',
  },
  {
    sha: '5d065a6',
    date: '2018-07-02',
    branch: 'master',
    title: '64,119-Vessel Registry & 14-Shard ITU Country-Code Router',
    filesTouched: ['data/index.js', 'data/mmsiDB.js', 'data/235.js … data/636.js'],
    summary:
      'Class A AIS position packets omit vessel names (broadcast only every 6 minutes in Type 5 static packets). After importing 64,119 global vessels on June 29 (`f3174db`), linear `.filter()` scans stalled single-core hardware—prompting a frequency analysis and horizontal partitioning into 14 Maritime Identification Digit (MID) shards (`366–369` US, `538` Marshall Islands, `636` Liberia, `477` Hong Kong, etc.).',
    engineeringLesson:
      'Domain structure (ITU 3-digit country prefixes) can slash linear search cost by up to 99%—a stepping stone toward true O(1) hash indexing.',
  },
  {
    sha: 'fff429a',
    date: '2018-07-11',
    branch: 'master',
    title: 'Automated Mocha Regression Suite & Headless Pi Zero W Edge Node',
    filesTouched: ['test/test.js', 'test/data.js', 'baseem/setupPIE.js', 'baseem/pi_AIS_Decoder.js'],
    summary:
      'Authored a 372-line Mocha specification suite (`test/test.js`) verifying 13 geospatial, compass, port-discovery, and array-sanitization functions, then provisioned a pocket-sized Raspberry Pi Zero W (`26fa9b9`, `07920a2`, Jul 23) over USB OTG (`dwc2`, `g_ether`) as an offline Wi-Fi Access Point for untethered coastal trials.',
    engineeringLesson:
      'Field software must survive zero-internet environments; automated unit tests lock down coordinate math before taking hardware onto a pier.',
  },
  {
    sha: '8e0181e',
    date: '2018-10-24',
    branch: 'master',
    title: '22-Page Formal AISHUD Technical Report & Live Field Demonstrations',
    filesTouched: ['MANTAS.md', 'README.md', 'test/beaches.js'],
    summary:
      'Completed five iterative revisions of a 22-page (4,537-word) technical report, integrated iPhone GPS observer tracking for coastal demonstrations, and delivered a live keynote briefing on fusing commercial off-the-shelf VHF receivers with mobile Augmented Reality.',
    engineeringLesson:
      'Engineering impact depends on clear technical writing and reliable live demonstrations—including deterministic seed fallbacks when harbor radio traffic goes quiet indoors.',
  },
  {
    sha: 'de015c1',
    date: '2018-12-12',
    branch: 'rpi',
    title: 'Linux CDC-ACM Serial Port Adaptation & Final Harbor Captures',
    filesTouched: ['AIS_Decoder.js', 'lib.js', 'DAISY.md', 'LANAI.md'],
    summary:
      'Documented dAISy dual-channel VHF LED diagnostics (`DAISY.md`) and field checklists (`LANAI.md`), captured high-density Sand Island harbor traffic, and adapted `findPort()` on branch `rpi` for Linux `/dev/ttyACM0` serial enumeration (`de015c1`), wrapping up repository commits on January 12, 2019 (`5079979`).',
    engineeringLesson:
      'Cross-platform hardware abstractions fail on brittle string slicing (`substring(9)` turning `/dev/ttyACM0` into `CM0`); inspect USB Vendor/Product IDs instead of OS path prefixes.',
  },
];

export const MONTHLY_COMMITS: Array<{ month: string; label: string; count: number; phase: string }> = [
  { month: '2018-04', label: 'Apr 18', count: 23, phase: 'Static Log Parsing' },
  { month: '2018-05', label: 'May 18', count: 136, phase: 'Live VHF Serial & AR Math' },
  { month: '2018-06', label: 'Jun 18', count: 65, phase: 'Core Consolidation & MMSI DB' },
  { month: '2018-07', label: 'Jul 18', count: 53, phase: 'MID Shards, Mocha & Pi Zero W' },
  { month: '2018-08', label: 'Aug 18', count: 18, phase: 'Module Restructuring' },
  { month: '2018-09', label: 'Sep 18', count: 25, phase: 'Coastal Datasets & Report V1' },
  { month: '2018-10', label: 'Oct 18', count: 38, phase: '22-Page Report & Keynote Demo' },
  { month: '2018-11', label: 'Nov 18', count: 25, phase: 'Lanaʻi & Sand Island Trials' },
  { month: '2018-12', label: 'Dec 18', count: 19, phase: 'Linux rpi Branch & Diagnostics' },
  { month: '2019-01', label: 'Jan 19', count: 23, phase: 'Archival Wrap-Up' },
];

export interface ArchitectureStage {
  id: string;
  index: string;
  name: string;
  hardwareOrModule: string;
  inputArtifact: string;
  outputArtifact: string;
  recruiterSummary: string;
  developerExplanation: string;
  seniorTradeoffs: string;
  sourceExcerpt: string;
  sourcePath: string;
}

export const ARCHITECTURE_STAGES: ArchitectureStage[] = [
  {
    id: 'vhf-rf',
    index: '01',
    name: 'Dual-Channel VHF Reception',
    hardwareOrModule: 'dAISy / dAISy+ AIS Receiver · 161.975 & 162.025 MHz',
    inputArtifact: 'GMSK Radio Bursts (9,600 bps)',
    outputArtifact: 'USB CDC-ACM Serial Byte Frames',
    recruiterSummary:
      'Integrated physical commercial off-the-shelf marine radio hardware directly with custom software—bridging RF electronics, USB serial drivers, and mobile interfaces without proprietary maritime consoles.',
    developerExplanation:
      'Commercial ships self-report position every 2–10 seconds across two VHF channels (87B and 88B). The dAISy receiver demodulates both channels, validates HDLC CRCs in hardware (flashing green for 250ms per valid packet), and streams NMEA 0183 ASCII sentences over USB at 38,400 / 115,200 baud.',
    seniorTradeoffs:
      'Using a ~$60–$100 COTS dual-channel USB receiver proved feasibility rapidly, though passive single-antenna VHF reception is horizon-limited (~5–15 NM depending on antenna elevation) and susceptible to macOS USB sleep disconnects (`DAISY.md`).',
    sourcePath: 'DAISY.md · test/data.js',
    sourceExcerpt: `// Hardware descriptor captured in test/data.js:163-169
{
  comName: '/dev/tty.usbmodem14541',
  manufacturer: 'Adafruit',
  locationId: '14540000',
  vendorId: '239a',
  productId: '800b'
}`,
  },
  {
    id: 'serial-ingest',
    index: '02',
    name: 'Decoupled Serial Ingestion',
    hardwareOrModule: 'AIS_Decoder.js · node-serialport',
    inputArtifact: '/dev/tty.usbmodem* (macOS) · /dev/ttyACM0 (Linux Pi)',
    outputArtifact: 'In-Memory UTF-8 NMEA Sentence Buffer',
    recruiterSummary:
      'Diagnosed and solved real asynchronous hardware-to-server lifecycle bugs—decoupling continuous serial I/O streams from HTTP polling clients so portable edge nodes could run unattended.',
    developerExplanation:
      'On startup, `SerialPort.list()` discovers the receiver port and attaches a persistent `port.on("data")` listener outside Express routes, converting incoming binary `Buffer` chunks to UTF-8 strings and appending them to an in-memory frame store.',
    seniorTradeoffs:
      'Keeping `port.on("data")` outside `app.post("/")` prevented `MaxListenersExceededWarning` and descriptor locks seen in earlier prototypes (`GPRMC.js`). However, `AIS_Decoder.js` pushed raw unframed `data` chunks into an unbounded array, whereas `GPRMC_Decoder.js` correctly piped `port.pipe(new Readline())`.',
    sourcePath: 'AIS_Decoder.js:37-59',
    sourceExcerpt: `SerialPort.list()
  .then(ports => lib.findPort(ports))
  .then(res => {
    let port = new SerialPort(res);
    port.on('data', (data) => {
      arr.push(lib.convertToUtf(data));
    });
  })
  .catch(() => {
    console.log("ERROR with Daisy -> couldnt find port...");
  });
// Leave port.on out of app.get() to prevent listener & port lock issues`,
  },
  {
    id: 'protocol-decode',
    index: '03',
    name: 'ITU-R M.1371 & NMEA Decoding',
    hardwareOrModule: 'ais-decoder-ts · node-nmea',
    inputArtifact: '!AIVDM,1,1,,A,15NG5dPP00... & $GPRMC,...',
    outputArtifact: 'Decoded { mmsi, lat, lon, sog, cog, hdg, status }',
    recruiterSummary:
      'Fused two distinct maritime & satellite binary/ASCII telemetry standards—shipboard AIS transponders and observer GPS receivers—into a unified coordinate pipeline.',
    developerExplanation:
      '`!AIVDM` payloads pack binary telemetry into 6-bit ASCII characters. `Decoder(arr, true)` strips framing, verifies XOR checksums, reassembles multi-part Type 5 messages, and extracts signed 28-bit longitude and 27-bit latitude integers (in 1/10,000th arc-minutes). Parallel `$GPRMC` streams provide observer latitude/longitude.',
    seniorTradeoffs:
      'Instantiating `new Decoder(arr, true).getResults()` inside every 1 Hz `POST /` re-parsed the entire historical session array (`O(N)` work per poll) and popped only the newest decoded record. Incremental decode on line arrival into an `Map<MMSI, VesselState>` eliminates redundant CPU cycles.',
    sourcePath: 'AIS_Decoder.js:89-99',
    sourceExcerpt: `app.post('/', (req, res) => {
  let device = req.body; // Observer { lat, lon }
  let results = new Decoder(arr, true).getResults();
  let step1 = lib.mapDataBuildObj(device, results);
  let step2 = lib.removeUndefined(step1);
  let cleanArray = lib.removeEmptyObjs(step2);
  let obj = cleanArray.pop();
  res.json(obj || tempObj);
});`,
  },
  {
    id: 'mmsi-shards',
    index: '04',
    name: '14-Shard Offline Vessel Registry',
    hardwareOrModule: 'data/index.js · 64,119 Vessel Records',
    inputArtifact: '9-Digit Numeric MMSI (e.g., 366909230)',
    outputArtifact: 'Resolved Vessel Name & Aids-to-Navigation Overrides',
    recruiterSummary:
      'Solved an offline edge-performance bottleneck on a 1 GHz single-core Raspberry Pi Zero W by analyzing global vessel data distributions and partitioning 64,119 ships into country-code shards.',
    developerExplanation:
      'Because ship names arrive only once every 6 minutes over radio, watchstanders would otherwise see raw 9-digit numbers (`367309860`) for minutes at a time. `searchMmsiDB()` slices the 3-digit ITU country prefix (`366`–`369` USA, `538` Marshall Islands, `636` Liberia) and searches only that shard plus local Honolulu harbor overrides.',
    seniorTradeoffs:
      'Prefix sharding cut scan counts by up to 99% compared to scanning all 64,119 objects, though `db.filter(...)[0]` still scanned the full shard array and held ~5.8 MB of JS object literals in V8 heap. A `Map` or SQLite B-tree achieves `O(1)` / `O(log N)` with minimal memory.',
    sourcePath: 'data/index.js:21-77',
    sourceExcerpt: `function searchMmsiDB(mmsi) {
  let countryCode = mmsi.toString().substring(0, 3);
  let db;
  switch (countryCode) {
    case '366': db = mmsiDB_366; break; // 649 US records
    case '367': db = mmsiDB_367; break; // 1,427 US records
    case '538': db = mmsiDB_538; break; // 3,410 MH records
    case '636': db = mmsiDB_636; break; // 3,729 LR records
    // ... 10 additional ITU MID shards ...
    default:    db = mmsiDB;            // 42,655 fallback records
  }
  let res = db.filter(e => e.mmsi === mmsi.toString())[0];
  return res ? res.name : mmsi;
}`,
  },
  {
    id: 'mercator-ar',
    index: '05',
    name: 'Spherical Mercator → AR Projection',
    hardwareOrModule: 'lib.js · _latLongToMerc & transformPointToAR',
    inputArtifact: 'Vessel (lat, lon) & Observer (lat, lon) in WGS84°',
    outputArtifact: 'Local Meter Offsets { x, z } + Range Tier + Scale',
    recruiterSummary:
      'Implemented the core mathematical bridge translating curved Earth GPS coordinates into 3D Augmented Reality camera coordinates aligned with the real ocean horizon.',
    developerExplanation:
      'First, `precision(coord, 6)` quantizes coordinates (~11 cm) so sub-meter GPS drift does not jitter AR labels. `_latLongToMerc()` maps degrees onto cylindrical meters (R = 6,378,137 m). `transformPointToAR()` subtracts the observer position and negates `Z` (`z = -(objY - devY)`) so North maps to ARKit/ViroReact `-Z`.',
    seniorTradeoffs:
      'Web Mercator (`EPSG:3857`) is conformal and simple, but stretches planar meter distances by sec(φ) (~7.35% at 21.3°N Oahu). Since angular bearing is preserved conformally, AR markers stayed aligned horizontally, while `poiScaleSize()` overrode perspective depth anyway! Today, a true East-North-Up (ENU) ellipsoidal tangent plane removes latitude scale stretch.',
    sourcePath: 'lib.js:14-38',
    sourceExcerpt: `const _latLongToMerc = (lat_deg, lon_deg) => {
  let lon_rad = (lon_deg / 180.0 * Math.PI);
  let lat_rad = (lat_deg / 180.0 * Math.PI);
  let sm_a = 6378137.0; // Earth Radius (m)
  let xmeters = sm_a * lon_rad;
  let ymeters = sm_a * Math.log((Math.sin(lat_rad) + 1) / Math.cos(lat_rad));
  return { x: xmeters, y: ymeters };
};

const transformPointToAR = (lat, long, deviceLat, deviceLon) => {
  let objPoint = _latLongToMerc(lat, long);
  let devicePoint = _latLongToMerc(deviceLat, deviceLon);
  return {
    x: objPoint.x - devicePoint.x,
    z: -(objPoint.y - devicePoint.y)
  };
};`,
  },
  {
    id: 'ar-hud',
    index: '06',
    name: 'Inverse-Perspective AR Symbology',
    hardwareOrModule: 'lib.js · poiScaleSize, colorCircle, showDontShow',
    inputArtifact: 'Meter Offsets { x, z } & Haversine Statute Miles',
    outputArtifact: 'ViroReact 3D HUD Scene Payload',
    recruiterSummary:
      'Designed human-centered visual hierarchy for high-glare bridge watchstanding—encoding range by color, suppressing distant clutter beyond 3 miles, and scaling 3D markers so ships kilometers away stay readable.',
    developerExplanation:
      'In a true-scale 3D AR world, a 1-meter marker placed 2,500 meters away projects to less than a tenth of a pixel. `poiScaleSize()` applies an 8-step non-linear multiplier (`10x` under 0.2 mi up to `200x` at 3 mi), `colorCircle()` assigns range material tokens, and `toCompass()` converts numeric headings into 16-wind bearings.',
    seniorTradeoffs:
      '`makeAisObj()` called `haversine()` three separate times per vessel (`howFarAway`, `showDontShow`, `poiScaleSize`, plus `colorCircle`), and discrete scale steps caused visible size jumps when a ship crossed 0.4 or 0.9 miles. Computing range once and using continuous angular-subtense scaling (`scale = k * distance`) yields smooth optical sizing.',
    sourcePath: 'lib.js:120-164',
    sourceExcerpt: `const poiScaleSize = (device, poi) => {
  let distance = haversine(
    { latitude: device.lat, longitude: device.lon },
    { latitude: poi.lat, longitude: poi.lon },
    { unit: 'mile' }
  );
  if (distance < 0.2) return 10;
  else if (distance < 0.4) return 20;
  else if (distance > 0.4 && distance <= 0.9) return 50;
  else if (distance > 0.9 && distance <= 1.5) return 140;
  else if (distance > 1.5 && distance <= 3) return 200;
  // ... up to 1000 beyond 10 miles
};`,
  },
];

export interface EvolutionComparison {
  id: string;
  title: string;
  era2018Summary: string;
  whyItHappened: string;
  era2018Code: string;
  modernApproachSummary: string;
  modernCode: string;
}

export const EVOLUTION_COMPARISONS: EvolutionComparison[] = [
  {
    id: 'boolean-short-circuit',
    title: 'JavaScript Logical Short-Circuit in Property Checks',
    era2018Summary:
      'In `constants.js`, `const hasCoords = "lon" && "lat"` was used inside `elem.hasOwnProperty(C.hasCoords)` with the intention of requiring both coordinates.',
    whyItHappened:
      'Natural English reads `"lon" and "lat"` as a conjunction, whereas JavaScript’s `&&` operator evaluates truthy operands left-to-right and returns `"lat"`. Because AIS decoders always emit `lat` and `lon` together on position reports, the bug stayed silent in production.',
    era2018Code: `// constants.js (2018)
const hasCoords = "lon" && "lat"; // Evaluates to "lat"

// lib.js:311
if (elem.hasOwnProperty(C.hasCoords)) {
  let state = makeAisObj(device, elem);
  return state;
}`,
    modernApproachSummary:
      'Explicit runtime numeric range validation paired with TypeScript type predicates (`elem is PositionedAisPacket`), catching `NaN`, `91°`/"not available" AIS sentinel values (`lat === 91`, `lon === 181`), and missing keys.',
    modernCode: `interface PositionedPacket {
  lat: number;
  lon: number;
}

function hasValidAisPosition(p: Partial<PositionedPacket>): p is PositionedPacket {
  return (
    typeof p.lat === 'number' &&
    typeof p.lon === 'number' &&
    Math.abs(p.lat) <= 90 &&   // Excludes ITU 91° "unavailable" sentinel
    Math.abs(p.lon) <= 180     // Excludes ITU 181° "unavailable" sentinel
  );
}`,
  },
  {
    id: 'buffer-utf8-detour',
    title: 'Node.js Binary Buffer Serialization Detour',
    era2018Summary:
      '`convertToUtf(data)` converted incoming serial `Buffer` chunks to UTF-8 by round-tripping through `JSON.stringify` → `JSON.parse` → `Buffer.from` → `.toString("utf8")`.',
    whyItHappened:
      'Inspecting a Node `Buffer` via `JSON.stringify(data)` prints `{"type":"Buffer","data":[33,65,73,...]}`. Without years of Node stream muscle memory, reconstructing `Buffer.from(parsed.data)` was an inventive empirical solution verified in `test4ally.js`.',
    era2018Code: `// lib.js:181-188 (2018)
const convertToUtf = (data) => {
  let json = JSON.stringify(data);
  let bufferOriginal = Buffer.from(JSON.parse(json).data);
  let aisLine = bufferOriginal.toString('utf8');
  return aisLine;
};`,
    modernApproachSummary:
      'Pipe the serial readable stream directly through a `\\r\\n` delimiter transform (`ReadlineParser`), guaranteeing complete NMEA lines without intermediate JSON heap allocations or split-frame corruption.',
    modernCode: `import { SerialPort } from 'serialport';
import { ReadlineParser } from '@serialport/parser-readline';

const parser = port.pipe(new ReadlineParser({ delimiter: '\\r\\n', encoding: 'ascii' }));
parser.on('data', (nmeaSentence: string) => {
  ingestNmeaFrame(nmeaSentence);
});`,
  },
  {
    id: 'map-vs-filter-pipeline',
    title: 'Higher-Order Array Sanitizers & Pipeline Ordering',
    era2018Summary:
      '`removeEmptyObjs` used `.map(..., [])` with an empty `if` branch, turning `{}` into `undefined` after `removeUndefined` had already run—even enshrining `[obj, undefined, undefined]` in `test/test.js:219`.',
    whyItHappened:
      'Fresh out of learning functional array methods, passing `, []` to `.map()` mirrored `.reduce(fn, [])`, and writing unit tests after observing existing function output locked in the accidental `undefined` slots.',
    era2018Code: `// lib.js:318-323 & AIS_Decoder.js:95-99 (2018)
const removeEmptyObjs = (arr) => {
  return arr.map(elem => {
    if (Object.keys(elem).length === 0) { }
    else { return elem; }
  }, []);
};

let step1 = lib.mapDataBuildObj(device, results);
let step2 = lib.removeUndefined(step1);
let cleanArray = lib.removeEmptyObjs(step2);`,
    modernApproachSummary:
      'Maintain a bounded, incrementally updated `Map<MMSI, VesselTrack>` keyed by vessel MMSI with TTL eviction, projecting active vessels in a single pass and pushing deltas over WebSockets or Server-Sent Events.',
    modernCode: `const activeFleet = new Map<string, VesselTrack>();

function upsertPacket(pkt: DecodedAisPacket): void {
  const prev = activeFleet.get(pkt.mmsi);
  activeFleet.set(pkt.mmsi, { ...prev, ...pkt, updatedAt: Date.now() });
}

function getVisibleContacts(observer: LatLon, maxMiles = 3): ProjectedContact[] {
  return Array.from(activeFleet.values())
    .filter((v) => Date.now() - v.updatedAt < 5 * 60_000)
    .map((v) => projectContactENU(observer, v))
    .filter((c) => c.distanceMiles < maxMiles);
}`,
  },
  {
    id: 'quadrant-dead-reckoning',
    title: 'Piecewise Quadrant Heuristics vs. Spherical Trigonometry',
    era2018Summary:
      '`positionPrediction(device, heading)` estimated a forward point using four quadrant `if` blocks dividing `heading` by `1, 3, 5, 7`, and `makeAisObj` used `else if (sog)` which skipped speed whenever `hdg` existed.',
    whyItHappened:
      'Under rapid demo deadlines, piecewise linear offsets gave a rough directional cue in each quadrant before full dead-reckoning math (`distance = sog * dt`, `sin`/`cos` components) was unified.',
    era2018Code: `// lib.js:201-211 & 289-299 (2018)
if (heading > 0 && heading <= 90) {
  n = heading; dn = 100 - n; de = 0 + n;
}
if (heading > 90 && heading <= 180) {
  n = heading / 3; dn = 0 - n; de = 100 - n;
}
// ...
if (elem.hasOwnProperty('hdg')) {
  state.prediction = positionPrediction(elem, elem.hdg);
} else if (elem.hasOwnProperty('sog')) {
  state.speed = elem.sog;
}`,
    modernApproachSummary:
      'Use Course Over Ground (`COG`) when maneuvering, scale displacement by actual `SOG` knots (1 kt = 0.5144 m/s) over a configurable lookahead horizon, and populate both velocity and predicted position independently.',
    modernCode: `function predictDeadReckoning(v: VesselTrack, lookaheadSec = 60): LatLon {
  const courseRad = ((v.cog ?? v.hdg ?? 0) * Math.PI) / 180;
  const meters = (v.sog ?? 0) * 0.514444 * lookaheadSec;
  const dLat = (meters * Math.cos(courseRad)) / 6378137;
  const dLon = (meters * Math.sin(courseRad)) / (6378137 * Math.cos((v.lat * Math.PI) / 180));
  return {
    lat: v.lat + (dLat * 180) / Math.PI,
    lon: v.lon + (dLon * 180) / Math.PI,
  };
}`,
  },
];

export const OPEN_AUTHOR_PROMPTS: Array<{
  id: string;
  context: string;
  questionForBaseem: string;
}> = [
  {
    id: 'first-sea-trial',
    context: 'Field Testing at Sand Island & Lanaʻi (May – Dec 2018)',
    questionForBaseem:
      'What was the exact moment on the shoreline when the first live vessel marker locked onto an actual ship hull moving across Honolulu Harbor—and what surprised you most compared to bench testing indoors?',
  },
  {
    id: 'pi-zero-constraint',
    context: 'Headless Raspberry Pi Zero W Pocket Server (July – Dec 2018)',
    questionForBaseem:
      'During portable battery-powered demos with the Pi Zero W broadcasting its own Wi-Fi network to the iPhone HUD, what physical enclosure or mounting setup did you carry into the field?',
  },
  {
    id: 'career-reflection',
    context: 'From Logreader (2018) to Conspectus & Spectavi at Cyclebyte',
    questionForBaseem:
      'Looking back from building containerized PostGIS/MQTT common operating pictures today, which specific lesson from wrestling with `logreader` still shapes how you design sensor-ingestion systems?',
  },
];
