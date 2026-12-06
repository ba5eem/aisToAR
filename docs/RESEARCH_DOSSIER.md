# Phase 1 Research Dossier — Forensic Investigation of `ba5eem/logreader`

> [!IMPORTANT]
> **What `logreader` Actually Is**: Despite its working repository name, `logreader` is **not** a web-server text log analyzer. It is the ingestion, decoding, geospatial-projection, and edge-server engine for **AISHUD** (*Automatic Identification System Heads-Up Display*)—a maritime situational-awareness prototype developed in Honolulu, Hawaiʻi (2018–2019) that fuses live **162 MHz VHF AIS ship transponder broadcasts (`!AIVDM`)** and **NMEA 0183 GPS streams (`$GPRMC`)** with **3D mobile Augmented Reality markers** so bridge lookouts and watchstanders can point a portable device at the ocean horizon and correlate visual ship silhouettes with real-time vessel identity, range, speed, and heading.

---

## 1. Repository Footprint & Git History Forensics

### Repository Metadata
- **Repository**: `ba5eem/logreader` (Private repository, ISC license in [package.json](file:///home/antigravity/ba5eem/logreader/package.json#L15))
- **Total Commits**: **425 commits** across **3 branches**:
  - `master` (`5079979`, latest commit `2019-01-12 10:59:18 -1000`) — Primary development line targeting macOS development and field tests in Honolulu Harbor, Sand Island, and Lanaʻi.
  - `origin/rpi` (`de015c1`, latest commit `2018-12-12 11:54:42 -1000`) — Edge hardware branch adapted for a headless **Raspberry Pi Zero W** running as a portable Wi-Fi Access Point, modifying USB CDC-ACM serial port discovery from macOS `/dev/tty.usbmodem*` to Linux `/dev/ttyACM0` ([lib.js diff on `rpi`](file:///home/antigravity/ba5eem/logreader/lib.js#L327-L338)).
  - `origin/workshop` (`1dfacfc`, latest commit `2018-06-21 13:49:44 -1000`) — Snapshot from mid-June 2018 containing refactored root-level decoders alongside exploratory Node.js hardware/ML workshop scripts (`brain.js`, `lidar.js`, `timer.js`).

### Chronological Commit Cadence (Committer Timestamps)
| Month | Commits | Key Engineering Milestones |
| :--- | ---: | :--- |
| **2018-04** | 23 | Repo initialized (`b917d1b`, Apr 16, 2018). Day-1 Python 3-liner (`6154ed8:main.py`) replaced within 23 minutes by Node.js space-delimited parser (`016dbac:index.js`, `b77b798:lib.js`) reading `decoded.log`; accidental commit of `node_modules` (339 files) immediately followed by `.gitignore` (`6dfd1f7`); first Haversine range filter (`56ad283:distance.js`, Apr 30). |
| **2018-05** | 136 | Peak R&D velocity. Express marker server (`d63e998:server.js`, May 1); transition from pre-decoded text logs to raw ITU-R M.1371 `!AIVDM` decoding via `ais-decoder-ts` (`3119ce3:aisdecoded.js`, May 9); live USB serial ingestion (`cbee5a2:serialReader.js`, May 16); AR Mercator projection & compass calibration (`17fc9e8:testForAr.js`, `da72d97:compassTesting.js`, May 17–21); NMEA `$GPRMC` GPS serial parsing (`7cad23c`, May 28) and **dAISy** VHF AIS receiver integration (`43d16af:daisy1.js`, May 29). |
| **2018-06** | 65 | Architectural consolidation (`751ea59`, Jun 1): earlier prototypes moved into `archive/`, establishing [AIS_Decoder.js](file:///home/antigravity/ba5eem/logreader/AIS_Decoder.js) + [lib.js](file:///home/antigravity/ba5eem/logreader/lib.js). Ingestion of **64,119-record global MMSI vessel registry** (`f3174db`, Jun 29). |
| **2018-07** | 53 | Performance sharding of MMSI database into **14 ITU country-prefix modules** (`5d065a6`, Jul 2); **Mocha unit test suite** covering 13 functions (`fff429a:test/test.js`, Jul 11); **Raspberry Pi Zero W** headless AP & USB OTG deployment guides and scripts (`26fa9b9`, `07920a2:setupPIE.js`, Jul 23). |
| **2018-08** | 18 | Workspace reorganization moving personal/Pi variants into `baseem/` and promoting Mocha tests to `/test` (`a61e7c6`, `76f4861`, Aug 13). |
| **2018-09 – 2018-10** | 63 | Oahu coastal coordinate dataset (`ebe71a8:test/beaches.js`, Oct 4); 22-page formal technical report authoring, keynote delivery, and iPhone GPS integration for live field demonstrations ([README.md](file:///home/antigravity/ba5eem/logreader/README.md#L40-L77), [MANTAS.md](file:///home/antigravity/ba5eem/logreader/MANTAS.md)). |
| **2018-11 – 2019-01** | 67 | Field operational runbooks and dAISy hardware diagnostics ([LANAI.md](file:///home/antigravity/ba5eem/logreader/LANAI.md), [DAISY.md](file:///home/antigravity/ba5eem/logreader/DAISY.md), Nov 14); Sand Island high-density harbor captures (`356c239`, Nov 20); `rpi` branch Linux `/dev/ttyACM0` serial port fix (`de015c1`, Dec 12); final project notes (`5079979`, Jan 12, 2019). |

> [!NOTE]
> **Timestamp Forensics (`AuthorDate` vs. `CommitterDate`)**: Exactly 134 of the 425 commits have an `AuthorDate` differing from `CommitterDate` by >2 days (including commits explicitly titled `"project backdate"` on May 10, 2018 with author dates in 2017–early 2018, and batch catch-up commits). In all historical timelines on the portfolio site, we report **verified `CommitterDate` milestones** (`April 16, 2018 – January 12, 2019`) and note the timestamp structure transparently rather than inflating the repo's active commit window.

---

## 2. Historical Context & Original Problem

### The Developer's Context
Based on repository artifacts and public biographical records (`ba5eem/CV`):
- After five years in Apple Retail leadership (2012–2017) and completing the full-time JavaScript Engineering immersive at **DevLeague** in Honolulu (July–December 2017), Baseem Missaghi joined the **Applied Research Laboratory at the University of Hawaiʻi (ARL/UH)** in March 2018 as an AR/VR Software Developer while also teaching part-time at DevLeague starting June 2018.
- `logreader` (begun April 16, 2018) was his first major professional engineering codebase—built with commercial off-the-shelf (COTS) hardware and open-source JavaScript libraries.

### The Maritime Problem
Watchstanders and bridge lookouts operating in congested harbors (such as Honolulu Harbor / Mamala Bay) face a dangerous **cognitive correlation gap**:
1. Commercial and naval vessels broadcast **AIS (Automatic Identification System)** packets over VHF marine radio (161.975 MHz Channel A and 162.025 MHz Channel B), containing MMSI identity, GPS position, speed over ground (`SOG`), course over ground (`COG`), and true heading (`HDG`).
2. Traditionally, AIS data lives on a **2D chartplotter inside a control room or navigation console**, while lookouts on the bridge wing scan the **3D visual horizon** through binoculars. Correlating *"which white hull at bearing 142° is moving at 12 knots vs. moored"* requires mental coordinate translation over voice circuits under time pressure.
3. **Why it started as `logreader`**: Before live VHF receivers arrived, the developer was handed static text dumps (`decoded.log`) captured from harbor receivers and tasked with extracting vessel positions and serving them to a mobile **ViroReact** AR client. As hardware arrived, `logreader` outgrew its name—becoming the full serial-to-AR spatial middleware server.

---

## 3. System Architecture & Information Flow

```mermaid
flowchart LR
  subgraph RF["VHF Marine Band & GPS"]
    VHF["Vessels & Buoys<br/>161.975 / 162.025 MHz<br/>ITU-R M.1371 !AIVDM"]
    GPS["Observer GPS<br/>NMEA 0183 $GPRMC<br/>or iPhone CoreLocation"]
  end

  subgraph Edge["Edge Hardware (Mac / Raspberry Pi Zero W AP)"]
    DAISY["dAISy / dAISy+ Receiver<br/>USB CDC-ACM Serial<br/>/dev/tty.usbmodem* or ttyACM0"]
    BUF["AIS_Decoder.js<br/>SerialPort Buffer → UTF-8<br/>In-Memory Frame Store"]
    DEC["ais-decoder-ts + node-nmea<br/>6-Bit ASCII Payload Unpacker"]
    DB["data/index.js<br/>14 MID Country-Code Shards<br/>64,119 Vessel Records"]
    GEO["lib.js Spatial Engine<br/>Spherical Mercator (x, -z)<br/>Haversine Range, Scale & Bearing"]
  end

  subgraph Client["Mobile AR Heads-Up Display"]
    VIRO["ViroReact iOS/Android App<br/>1 Hz HTTP POST {lat, lon}<br/>3D World-Space Vessel Markers"]
  end

  VHF --> DAISY --> BUF --> DEC --> GEO
  DB --> GEO
  GPS --> VIRO
  VIRO -- "POST / {lat, lon}" --> GEO
  GEO -- "JSON {mmsi, name, x, z, scl, distance, hdg, prediction}" --> VIRO
```

### Step-by-Step Data Pipeline
1. **Hardware Discovery ([lib.js:327-338](file:///home/antigravity/ba5eem/logreader/lib.js#L327-L338))**: `SerialPort.list()` enumerates host serial interfaces; `findPort()` slices `/dev/tty.` to match `usbmodem` on macOS (or `CM0` from `/dev/ttyACM0` on Raspberry Pi Linux in branch `rpi`).
2. **Serial Stream Ingestion ([AIS_Decoder.js:44-51](file:///home/antigravity/ba5eem/logreader/AIS_Decoder.js#L44-L51))**: Raw `Buffer` chunks emitted by `port.on('data')` are converted to UTF-8 strings via `convertToUtf()` and appended to the in-memory `arr` frame buffer, deliberately kept outside the Express route handler to avoid listener leaks and port locks.
3. **Observer-Driven Decoding ([AIS_Decoder.js:89-99](file:///home/antigravity/ba5eem/logreader/AIS_Decoder.js#L89-L99))**: The ViroReact mobile client polls `POST /` on port `9000` every second with the observer's `{ lat, lon }`. `new Decoder(arr, true).getResults()` unpacks `!AIVDM` 6-bit armored payloads into structured AIS objects.
4. **MMSI Identity Resolution ([data/index.js:21-97](file:///home/antigravity/ba5eem/logreader/data/index.js#L21-L97))**: Since Class A AIS Position Reports (Types 1, 2, 3) transmit only a 9-digit numeric `MMSI`—while vessel names arrive only every 6 minutes in Type 5 Static/Voyage messages—`searchMmsiDB()` extracts the 3-digit ITU Maritime Identification Digit (`mmsi.substring(0,3)`) and routes lookups across 14 country shards plus local Honolulu harbor overrides (`993692030` buoy, `993692044` safe water beacon, `367433780` *Star of Honolulu*).
5. **Geodetic-to-AR Projection ([lib.js:14-38](file:///home/antigravity/ba5eem/logreader/lib.js#L14-L38))**:
   - Coordinates are rounded to 6 decimal places (~11 cm precision) via `precision(coord, 6)` to suppress GPS/AIS float jitter from redrawing AR markers ([archive/dateTest.js:65](file:///home/antigravity/ba5eem/logreader/archive/dateTest.js#L65) documents measured moored-vessel drift of `-0.000015°`).
   - `_latLongToMerc()` projects both vessel and observer `(lat, lon)` onto Spherical Mercator meters ($R = 6{,}378{,}137\text{ m}$):
     $$x = R \cdot \lambda_{\text{rad}}, \qquad y = R \cdot \ln\!\left(\frac{\sin\varphi_{\text{rad}} + 1}{\cos\varphi_{\text{rad}}}\right)$$
   - `transformPointToAR()` computes relative meter offsets from the observer and **negates the North-South axis** (`z = -(objY - devY)`) because ViroReact / ARKit uses a right-handed 3D camera coordinate system where `-Z` points North/forward!
6. **Visual Culling, Threat Tiering & Scale Compensation ([lib.js:41-158](file:///home/antigravity/ba5eem/logreader/lib.js#L41-L158))**:
   - `showDontShow()`: Culls vessels beyond 3 miles (`distance < 3`) to prevent marker clutter ("marker pollution" noted in [notes/noteswithnoah.js:23](file:///home/antigravity/ba5eem/logreader/notes/noteswithnoah.js#L23)).
   - `colorCircle()`: Classifies Haversine distance into ViroReact material keys (`distanceNear` < 1 mi, `distanceMid` 1–2 mi, `distanceFar` 2–4 mi, `distance4` > 4 mi).
   - `poiScaleSize()`: Applies an 8-tier stepped scale multiplier (`10` under 0.2 mi up to `1000` beyond 10 mi) so 3D AR markers placed kilometers away in true meter-space remain legible rather than shrinking to sub-pixel dots!

---

## 4. Most Technically Interesting Solutions & Historical Challenges

1. **Solving Day-1 Column-Swapped Harbor Logs (`016dbac:index.js`, Apr 16, 2018)**
   - *Challenge*: In the initial `decoded.log`, Type 21 Aids-to-Navigation printed `lon` before `lat` (`-157.9397 21.2683`) with multi-space padded names, whereas ship reports printed `lat` before `lon` (`21.3064 -157.8718`).
   - *Solution*: Tokenizing each line and using integer-degree signatures (`parseInt(token) === 21` for Oahu latitude, `-157`/`-158` for Oahu longitude) to extract valid coordinates regardless of column order.
2. **Perspective Compensation in True-Scale Outdoor AR (`transformPointToAR` + `poiScaleSize`)**
   - *Challenge*: Early mobile AR frameworks (ARKit 1.x / ViroReact in 2018) were designed for tabletop/room-scale meter coordinates (`1–5 m`). Placing an object at `(x: -2727m, z: 2655m)` caused perspective division to shrink a `1m` mesh below 1 pixel or clip against the far plane, while micro-fluctuations in GPS/AIS floats caused distant markers to jump wildly.
   - *Solution*: Combining 6-decimal coordinate quantization (`precision(coord, 6)`), Spherical Mercator tangent offsets (`transformPointToAR`), a 3-mile visibility horizon (`showDontShow`), compass cardinal calibration markers at ±100 m (`geo._makeCompass` in [archive/test4.js:132-137](file:///home/antigravity/ba5eem/logreader/archive/test4.js#L132-L137)), and non-linear inverse-perspective scaling (`poiScaleSize`).
3. **Partitioning 64,119 Global Vessels for a Single-Core Raspberry Pi Zero W ([data/index.js](file:///home/antigravity/ba5eem/logreader/data/index.js))**
   - *Challenge*: Resolving numeric MMSIs offline at sea without internet access on a 1 GHz ARM11 Pi Zero W (512 MB RAM). Scanning a monolithic 64,119-entry array via `.filter()` on every decoded packet stalled the event loop.
   - *Solution*: Analyzing frequency distributions of 3-digit ITU Maritime Identification Digits (commented profiler in [data/index.js:101-125](file:///home/antigravity/ba5eem/logreader/data/index.js#L101-L125)) and partitioning 21,464 high-frequency vessels into 14 country-code modules (`366–369` US, `538` Marshall Islands, `636` Liberia, `477` Hong Kong, etc.).
4. **Offline Field Hardware Integration (`DAISY.md`, `LANAI.md`, `baseem/setupPIE.js`)**
   - *Challenge*: Operating on beaches, boats, and harbor piers without internet, cellular reliability, or wall power—dealing with USB sleep disconnects on macOS, Linux `/dev/ttyACM0` vs. macOS `/dev/tty.usbmodem*` naming, headless USB-OTG (`dwc2`, `g_ether`) provisioning, and graceful fallback (`tempObj` seed vessel) when no live AIS packet was in range during indoor briefings.

---

## 5. Honest Assessment of Imperfections, Bugs & Technical Debt

To honor Phase 1 and Phase 5 (`07 — The evolution of an engineer`), we document actual imperfections preserved in the 2018–2019 codebase:

1. **Unresolved Git Merge Conflict on `master` ([AIS_Decoder.js:9-12](file:///home/antigravity/ba5eem/logreader/AIS_Decoder.js#L9-L12))**: `<<<<<<< HEAD` / `>>>>>>> 9a1a008...` markers remain in `AIS_Decoder.js` on `master` (resolved cleanly on branch `rpi`), preventing `node AIS_Decoder.js` from parsing on `master` without removing the 4 conflict lines. (A second conflict marker also remains in [archive/test4.js:129-157](file:///home/antigravity/ba5eem/logreader/archive/test4.js#L129-L157).)
2. **JavaScript Short-Circuit Constant Bug ([constants.js:2](file:///home/antigravity/ba5eem/logreader/constants.js#L2))**: `const hasCoords = "lon" && "lat";` evaluates in JS to `"lat"`, so `elem.hasOwnProperty(C.hasCoords)` checks only `"lat"` rather than both `"lon"` and `"lat"`.
3. **Unbounded Serial Array & Single-Vessel `.pop()` Bottleneck ([AIS_Decoder.js:47-100](file:///home/antigravity/ba5eem/logreader/AIS_Decoder.js#L47-L100))**:
   - `port.on('data')` pushes unframed USB byte chunks into `arr` (unlike `GPRMC_Decoder.js`, which properly piped through `SerialPort.parsers.Readline`), so split NMEA lines across USB packets can fail checksum decoding.
   - Every `POST /` re-decodes the entire growing `arr` from index 0 (`O(N)` per request) and returns only `cleanArray.pop()` (the single latest packet) rather than an active vessel state table keyed by MMSI.
4. **`removeEmptyObjs` Using `.map()` Instead of `.filter()` ([lib.js:318-323](file:///home/antigravity/ba5eem/logreader/lib.js#L318-L323))**:
   - Returning nothing in the `if (Object.keys(elem).length === 0)` branch of `.map()` yields `undefined` elements (`[obj, undefined, undefined]`, even codified in [test/test.js:219-226](file:///home/antigravity/ba5eem/logreader/test/test.js#L219-L226)), and running `removeEmptyObjs` *after* `removeUndefined` re-introduces `undefined` into `cleanArray`! Also note `.map(fn, [])` passing `[]` as `thisArg`, reflecting a developer generalizing `.reduce(fn, [])`.
5. **Mutually Exclusive `hdg` vs. `sog` Branch ([lib.js:289-299](file:///home/antigravity/ba5eem/logreader/lib.js#L289-L299))**: `if (elem.hasOwnProperty('hdg')) ... else if (elem.hasOwnProperty('sog'))` omits `state.speed` whenever `hdg` is present.
6. **Piecewise Quadrant Approximation in `positionPrediction` ([lib.js:190-235](file:///home/antigravity/ba5eem/logreader/lib.js#L190-L235))**: Divides `heading` by `1, 3, 5, 7` across quadrants instead of `[d * Math.cos(rad), d * Math.sin(rad)]`, and Mercator scale distortion (`1 / cos(lat)`, ~7.4% at 21.3°N Oahu) slightly stretches meter distances in `_latLongToMerc` compared to a true local East-North-Up (ENU) tangent plane.
7. **Buffer Serialization Detour (`convertToUtf`, [lib.js:181-188](file:///home/antigravity/ba5eem/logreader/lib.js#L181-L188))**: Converts a `Buffer` via `JSON.stringify` → `JSON.parse` → `Buffer.from` → `.toString('utf8')` instead of `data.toString('utf8')`.
8. **Test Drift ([test/test.js:53-60](file:///home/antigravity/ba5eem/logreader/test/test.js#L53-L60) vs. [lib.js:140-142](file:///home/antigravity/ba5eem/logreader/lib.js#L140-L142))**: `poiScaleSize` for 0.4–0.9 mi was tuned in the field from `70` (still in `baseem/pi_lib.js`) to `50` in `lib.js` without updating the two corresponding Mocha assertions, and `lib.js` imports unused native `serialport` at top level.

---

## 6. Phase 8 Security, Privacy & Licensing Audit

Before designing or writing public code, every file in `ba5eem/logreader` was audited:

| Category | Finding in Original Repo | Action Taken for Revival Website |
| :--- | :--- | :--- |
| **Credentials / Secrets** | Headless Pi Wi-Fi SSID/PSK and SSH password in `README.md:180-183` and `baseem/setupPIE.js:16-17`. | **Strictly excluded.** Never shown in documentation, code snippets, or screenshots. |
| **Cloud / Infra IDs** | AWS Account ID, IAM Role ARN, SNS Topic ARN, S3 bucket, Rekognition tokens in `baseem/videoAnalysis/index.js`; EC2 security group & AMI IDs in `notes/submac-arl.js`. | **Strictly excluded.** Exploratory cloud scripts are outside core AISHUD scope and redacted completely. |
| **Employer / Sponsor Notes** | Internal meeting notes, staff travel schedules, colleague first names, and HR feedback in `notes/*.js` and `README.md`; sponsor acronyms. | **Strictly excluded.** Public narrative discusses the maritime engineering problem and publicly documented ARL/UH AR prototyping role (`ba5eem/CV`) without internal notes or private coworker records. |
| **Captured Field Logs** | Raw AIS captures in `logs/*.log` (including `logs/rimpac.log`, `logs/bigData.log`). | **Strictly excluded from browser bundle.** Replaced with 100% synthetic, specification-compliant ITU-R M.1371 `!AIVDM` & NMEA `$GPRMC` frames generated specifically for Honolulu Harbor simulation. |
| **Hostnames & Paths** | `*.local` MacBook hostnames in git author metadata and `/Users/dev/...` paths in `archive/aisdecoded.js`. | **Sanitized / excluded** from public UI and code excerpts. |
| **Open-Source Licenses** | `ais-decoder-ts` (MIT), `node-nmea` (ISC), `haversine` (MIT), `three` (MIT), `gsap` (Standard No-Charge), `pbakaus/impeccable` (Apache-2.0 guidance), `patch-gg/pixelfx` (MIT inspiration), `ManimCommunity/manim` (MIT). `lemomo-ai/lemo-opuscar` uses mixed asset licenses (`CC-BY-NC` on some demos), so **zero assets or code** are copied from `lemo-opuscar`—only high-level deterministic `render(t)` staging principles are studied. | **100% compliant** with commercial/portfolio static deployment. |
