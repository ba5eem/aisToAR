# Phase 2 & 3 — Brand Identity, Creative Direction & Design System

## 1. Naming Exploration & Evaluation (18 Candidates)

`logreader` was a Day-1 working folder name from April 16, 2018, when the software parsed static harbor text dumps (`decoded.log`). Within six weeks, the system had evolved into a live VHF marine radio (`!AIVDM`), GPS (`$GPRMC`), Spherical Mercator, and mobile Augmented Reality sighting engine—and fits today inside the **Cyclebyte** product lineage alongside *Conspectus* (`conspectus.cyclebyte.dev`), *Spectavi*, and *Elevé* (`eleve.cyclebyte.dev`).

We evaluated 18 candidates against five criteria (1–5 scale): **Technical Truth**, **Cyclebyte Brand Harmony**, **Distinctiveness**, **Pronounceability**, and **Visual Emblem Potential** (avoiding all generic compounds like *LogAI*, *SmartLog*, or *LogReader Pro*, and avoiding collisions with existing Cyclebyte repos *Conspectus* and *Spectavi*):

| # | Candidate | Etymology / Domain Meaning | Tech Truth | Cyclebyte Fit | Distinct | Clarity | Visual | Total | Verdict |
| :- | :--- | :--- | :-: | :-: | :-: | :-: | :-: | :-: | :--- |
| **1** | **Pelorus** | Bridge-wing nautical sighting instrument used by watchstanders to take relative bearings on distant vessels and correlate visual horizons with navigation plots. | **5** | **5** | **5** | **5** | **5** | **25** | **Selected Winner** |
| 2 | **Alidade** | Rotating optical sighting arm atop a pelorus, sextant, or plane table (*al-ʿiḍāda*). | 5 | 5 | 5 | 4 | 5 | 24 | Strong runner-up; used as internal UI component name for the bearing sightline. |
| 3 | **Stadimeter** | Naval optical rangefinder calculating vessel distance from masthead angle (echoing angular-size math in `README.md:155-177`). | 5 | 4 | 5 | 3 | 4 | 21 | Evocative, slightly clinical pronunciation. |
| 4 | **Loxodrome** | Curve of constant compass bearing projected as a straight line on a Mercator chart (`_latLongToMerc`). | 5 | 5 | 5 | 3 | 4 | 22 | Great math tie-in; harder everyday recall. |
| 5 | **Azimuth** | Horizontal angular bearing from true north (`geo.bearing`). | 5 | 4 | 3 | 5 | 4 | 21 | Accurate, widely used across tech products. |
| 6 | **Fiducial** | Reference marker anchored in an optical or AR field of view (`tempObj` seed marker). | 4 | 4 | 4 | 4 | 4 | 20 | Captures AR side, misses VHF maritime soul. |
| 7 | **Binnacle** | Deck housing for a ship's compass and compensating magnets. | 4 | 4 | 5 | 4 | 4 | 21 | Memorable nautical noun, slightly heavy. |
| 8 | **Astrolabe** | Classical celestial inclinometer and planisphere. | 3 | 4 | 3 | 5 | 5 | 20 | Celestial rather than surface-traffic AIS. |
| 9 | **Pharos** | Ancient lighthouse / maritime safe-water beacon (`993692044`). | 4 | 5 | 3 | 5 | 4 | 21 | Implies transmitting light rather than receiving/fusing telemetry. |
| 10 | **Clinometer** | Shipboard instrument measuring roll/pitch inclination. | 2 | 4 | 4 | 4 | 3 | 17 | Wrong physical axis. |
| 11 | **Lubberline** | Fixed zero-degree bow reference line on a compass rose. | 4 | 3 | 5 | 3 | 4 | 19 | Colloquial "lubber" undermines dignity. |
| 12 | **Meridian** | Line of longitude (`lon_rad`). | 4 | 4 | 2 | 5 | 4 | 19 | Overused in enterprise/finance branding. |
| 13 | **Sextant** | Doubly-reflecting celestial navigation instrument. | 3 | 4 | 2 | 5 | 5 | 19 | Widely taken in open-source tooling. |
| 14 | **Vigil** | Watchkeeping on deck at night. | 4 | 4 | 2 | 5 | 3 | 18 | Common monitoring tool name. |
| 15 | **Nauta** | Latin for mariner/navigator. | 3 | 4 | 3 | 5 | 3 | 18 | Broad, less specific to telemetry sighting. |
| 16 | **Specula** | Latin watchtower / lookout post. | 4 | 4 | 4 | 4 | 3 | 19 | Too close to existing Cyclebyte repo *Spectavi*. |
| 17 | **Bathymeter** | Depth-sounding instrument. | 2 | 3 | 4 | 4 | 3 | 16 | Subsurface seafloor rather than surface AIS. |
| 18 | **Watchstander** | Bridge lookout personnel. | 4 | 2 | 4 | 5 | 2 | 17 | Literal English compound, lacks Cyclebyte cadence. |

### Brand Architecture & Historical Preservation
- **Product Name**: **Pelorus** (*by Cyclebyte*)
- **Historical Attribution**: Always paired transparently with its archival identity: *"Originally engineered in 2018–2019 as `logreader` (the spatial middleware engine for AISHUD)."*
- **Core Brand Narrative**:
  > *For centuries, bridge lookouts sighted vessels across a brass pelorus—aligning human vision with a compass bearing while remaining blind to a ship's name, speed, or intent. Pelorus tells the story of how a first-year engineer wired a dual-channel VHF marine radio receiver, a pocket Raspberry Pi Zero W, Spherical Mercator math, and mobile Augmented Reality together so watchstanders could look at the horizon and read the sea directly.*

---

## 2. Creative Direction — *The Hydrographic Bridge-Wing Monograph*

### Visual World & Pacing
Rather than a SaaS marketing template or a single dark-mode scroll, **Pelorus** alternates deliberately between two physical maritime environments:
1. **Night-Watch Instrument Slate (`#081018` → `#0D1824`)** — Used for optical horizons, 3D Three.js spatial projections, live `!AIVDM` bit-unpackers, and dAISy dual-channel LED hardware simulations. Designed for low-glare contrast like a ship's bridge at nautical twilight.
2. **Hydrographic Chart Vellum (`#F3EFE6` → `#EAE4D7`)** — Used for long-form documentary prose, historical timelines, mathematical derivations, and architectural post-mortems, evoking engraved NOAA/Admiralty coast survey monographs and Stripe Press publications.

### Strict Anti-Slop Guardrails (Adapted from `pbakaus/impeccable`)
- **Zero eyebrow/kicker labels above headings** — Headings speak with typographic authority on their own.
- **Zero uniform 3-column icon-card grids or nested bento cards** — Every section uses bespoke editorial asymmetric grids, full-bleed interactive instruments, or tabular engineering schedules.
- **Zero purple/violet dark-mode glows, gradient text fills, or floating decorative particles** — Every moving point in 3D or 2D represents an actual VHF frame, Mercator meter vector, or vessel position.
- **Zero monospace-as-costume** — Monospace (`JetBrains Mono`) is reserved strictly for source code, NMEA/AIS sentences, MMSI numbers, coordinates, commit SHAs, and `tabular-nums` instrument readouts.

---

## 3. Complete Design System Specification

### Color Tokens (HSL-Tailored)
| Token | Value | HSL | Purpose & Semantic Meaning |
| :--- | :--- | :--- | :--- |
| `--ink-abyss` | `#081018` | `hsl(210, 50%, 6%)` | Primary bridge-wing instrument canvas |
| `--ink-panel` | `#0E1A27` | `hsl(211, 47%, 10%)` | Elevated instrument housing & code plate |
| `--ink-well` | `#132334` | `hsl(211, 46%, 14%)` | Interactive control well & active row |
| `--vellum-paper` | `#F3EFE6` | `hsl(41, 35%, 93%)` | Archival monograph & technical dossier surface |
| `--vellum-plate` | `#E8E2D5` | `hsl(41, 27%, 87%)` | Engraved diagram plate on vellum chapters |
| `--text-on-dark` | `#EDEAE2` | `hsl(43, 23%, 91%)` | Primary warm alabaster text on dark (15.4:1 contrast) |
| `--text-muted-dark`| `#97A9BA` | `hsl(209, 21%, 66%)` | Slate-tinted secondary text on dark (6.8:1 contrast, never dead gray) |
| `--text-on-vellum`| `#0B1520` | `hsl(211, 49%, 8%)` | Deep India ink text on vellum (15.8:1 contrast) |
| `--text-muted-vel`| `#3E5062` | `hsl(210, 23%, 31%)` | Tinted secondary ink on vellum (7.1:1 contrast) |
| `--signal-vermilion`| `#E05A3A`| `hsl(12, 73%, 55%)` | Pelorus sighting line, primary action & `distanceNear` (< 1 mi) |
| `--signal-brass` | `#C99A49` | `hsl(38, 55%, 54%)` | Engraved azimuth dial, `distanceMid` (1–2 mi) |
| `--signal-pelagic`| `#4B9CD3` | `hsl(204, 60%, 56%)` | Mercator gridlines, VHF wave & `distanceFar` (2–4 mi) |
| `--signal-daisy` | `#2EC47A` | `hsl(150, 62%, 47%)` | dAISy valid-packet LED pulse (`DAISY.md`) |

### Typography Hierarchy
- **Editorial & Display Face**: `Newsreader` (Variable Optical Size `6..72`, weights `400`, `500`, `400 italic`)
  - Hero Display: `clamp(2.65rem, 5.4vw, 5.25rem)`, `line-height: 1.04`, `letter-spacing: -0.032em`, `text-wrap: balance`
  - Chapter Title (`h2`): `clamp(1.95rem, 3.5vw, 3.25rem)`, `line-height: 1.1`, `letter-spacing: -0.025em`
- **UI & Technical Prose Face**: `Plus Jakarta Sans` (Weights `400`, `500`, `600`, `700`)
  - Body Measure: `65ch–72ch`, `font-size: clamp(1rem, 1.06vw, 1.125rem)`, `line-height: 1.68`
- **Telemetry & Code Face**: `JetBrains Mono` (Weights `400`, `500`)
  - Enforced `font-variant-numeric: tabular-nums` across all coordinate, bearing, MMSI, and range readouts.

### Logo Anatomy
- **Mark**: 360° Pelorus Compass Ring (`16` radial ticks honoring `lib.toCompass`'s 16-wind division), horizontal sea-horizon lubber line, and a `32°` vermilion alidade sighting needle intersecting an AIS vessel diamond reticle.
- **Wordmark**: `PELORUS` set in tracked `Plus Jakarta Sans` Semibold paired with subtle `BY CYCLEBYTE` archival stamp.

### Motion & Accessibility Choreography
- **Deterministic `render(t)`**: Every procedural visualization exposes a scrubbable time/step state so visitors can pause, scrub frame-by-frame, or inspect values at leisure.
- **Reduced Motion (`prefers-reduced-motion: reduce`)**: Automatically disables continuous camera orbit, scroll-jacking, and rapid LED strobing, presenting crisp high-information static diagrams and instant step controls.
