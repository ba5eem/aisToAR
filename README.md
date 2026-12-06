# Pelorus by Cyclebyte

**Sighting the invisible sea.**

An interactive software engineering monograph and synthetic browser laboratory reviving `ba5eem/logreader` (2018–2019)—Baseem Missaghi’s first major programming project, originally built in Honolulu, Hawaiʻi as the spatial telemetry server for **AISHUD** (*Automatic Identification System Heads-Up Display*).

---

## Exhibition Overview

- **Home (`/`)** — Interactive Three.js 3D VHF-to-AR harbor projection, bridge-wing split-attention experiment, and monograph index.
- **The Story (`/story/`)** — Verified historical narrative from Day 1 (`b917d1b`, April 16, 2018) through coastal field trials at Sand Island and Lanaʻi, with explicit open prompts where personal memories live outside Git.
- **Interactive Demo (`/demo/`)** — Browser simulation executing a faithful TypeScript port of the original 2018 `lib.js` Spherical Mercator, Haversine, compass, and 14-shard MMSI lookup engine over 100% synthetic ITU-R M.1371 `!AIVDM` & NMEA `$GPRMC` streams.
- **Architecture (`/architecture/`)** — Six-stage interactive pipeline explorer with Recruiter, Developer, and Senior Engineer depth lenses, live Mercator latitude distortion calculator, and the complete Technical Dossier.
- **Engineering (`/engineering/`)** — Four deep technical case studies, pre-rendered Manim mathematical animations, PixelFX-inspired `dAISy` dual-channel LED diagnostic simulator, and candid 2018-vs-today code comparisons.
- **Development History (`/history/`)** — Interactive 425-commit cadence explorer across `master`, `rpi`, and `workshop`, plus the multi-year Cyclebyte lineage (*Conspectus*, *Spectavi*).
- **About (`/about/`) & Hire (`/hire/`)** — Baseem Missaghi’s engineering trajectory, transparent authorship attribution, and recruiter/hiring manager dossier.
- **Privacy (`/privacy/`)** — Zero cookies, zero analytics, zero tracking, and archival sanitization policy.

## Commands

```bash
npm run dev     # Start local Next.js development server
npm test        # Run 2018 math parity, !AIVDM codec, and security leak tests
npm run build   # Export static HTML/CSS/JS site to ./out
npm run lint    # Run ESLint checks
```

See [DEPLOYMENT.md](./DEPLOYMENT.md) for Azure Static Web Apps deployment instructions.
