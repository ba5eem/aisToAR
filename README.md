# AIS-to-AR by Cyclebyte

**Live 162 MHz ship radio to Augmented Reality — an interactive portfolio exhibition & browser simulator of my first major engineering project.**

[![Deploy to Azure Static Web Apps](https://github.com/ba5eem/aisToAR/actions/workflows/azure-static-web-apps.yml/badge.svg)](https://github.com/ba5eem/aisToAR/actions/workflows/azure-static-web-apps.yml)

---

## What Is AIS-to-AR?

Ships continuously broadcast their GPS position, speed, heading, and MMSI identity over VHF marine radio (`161.975 / 162.025 MHz`) using the **Automatic Identification System (AIS)**. Out on a bridge wing or harbor pier, matching five distant white hulls on the water to a scrolling table of latitude/longitude coordinates inside a cabin means constant mental guesswork.

In **2018–2019** (originally built in Honolulu, Hawaiʻi as `ba5eem/logreader`), I wired a dual-channel USB `dAISy` VHF radio receiver to a headless **Raspberry Pi Zero W**, unpacked raw 168-bit ITU-R M.1371 `!AIVDM` radio bursts, sharded a **64,119-vessel** offline MMSI registry across 14 ITU country-prefix modules so a single-core 1 GHz ARM11 CPU wouldn't stall, and projected each vessel into right-handed 3D meter space (`x` East, `-z` North) for an **iPhone AR camera HUD**.

This repository is the modern, interactive web exhibition and browser simulator bringing that hardware project to life—while keeping my original 2018 repository untouched as a historical artifact.

```text
162 MHz VHF Radio (!AIVDM) ──▶ USB Serial / Raspberry Pi ──▶ 6-Bit Bitstream Decoder
                                                                       │
iPhone AR HUD (x, -z) ◀── Spherical Mercator / ENU Math ◀── 14-Shard 64,119-Ship DB
```

---

## Interactive Experiences Inside

| Experience | What You Can Try |
| :--- | :--- |
| **3D Mercator Meter Stage** (`/`) | Orbit the live 60fps Three.js harbor projection, lock onto individual vessel markers, scrub **Signal Fusion (`0–100%`)**, or trigger a full **Replay 0→100%** sweep. |
| **Live 162 MHz Receiver & AR Console** (`/` & `/demo/`) | Switch Honolulu & Lanaʻi `$GPRMC` observer stations, drag-to-pan the iPhone AR viewfinder, spawn synthetic `!AIVDM` ships ahead of the camera, and compare my original **2018 `lib.js`** math (authentic quirks preserved) against a **Modern ENU** tangent plane. |
| **Bridge-Wing Correlation Experiment** (`/`) | Toggle between an unfused below-deck coordinate console and fused **AIS-to-AR** horizon callouts to feel the reduction in lookout cognitive load. |
| **Interactive Mathematical Proofs** (`/`, `/architecture/`, `/engineering/`) | Scrub step-by-step 60fps derivations of `_latLongToMerc() → transformPointToAR()`, 168-bit `!AIVDM` 6-bit ASCII unpacking, and `O(N)` → `O(N/k)` → `O(1)` MMSI lookup scaling. |
| **Inside the Machine** (`/architecture/`) | Step through all 6 pipeline stages with **Recruiter**, **Developer**, and **Senior Engineer** depth lenses plus a live `sec(φ)` Mercator latitude distortion bench (`0°–65°N`). |
| **dAISy Hardware & 6-Bit Frame Inspector** (`/engineering/`) | Inspect dual-channel VHF LED states from `DAISY.md`, corrupt NMEA XOR checksums live, and watch 168-bit fields decode in real time alongside honest **2018 vs. Today** code diffs. |
| **425-Commit History & Lineage** (`/history/`) | Explore the verified commit cadence across `master`, `rpi`, and `workshop` (Apr 2018 – Jan 2019) and trace how this project evolved into my current **Cyclebyte** platforms (*Conspectus* & *Spectavi*). |

---

## Architecture & Tech Stack

- **Frontend & Build:** React 19, TypeScript 5, Vite 8 (custom static multi-page pre-render in [`scripts/build-static.mjs`](./scripts/build-static.mjs) emitting 100% static HTML/CSS/JS into `./out/`)
- **3D & Visualizations:** Three.js WebGL harbor stage, high-DPI 60fps HTML5 Canvas procedural proofs & quantized LED matrix
- **Core Telemetry Engine:** Pure TypeScript port of my 2018 `lib.js` geospatial math ([`src/lib/pelorusEngine.ts`](./src/lib/pelorusEngine.ts)) + specification-compliant ITU-R M.1371 `!AIVDM` / `$GPRMC` synthetic codec ([`src/lib/syntheticAis.ts`](./src/lib/syntheticAis.ts))
- **Typography & Design System:** Locally bundled `@fontsource-variable` fonts (*Newsreader*, *Plus Jakarta Sans*, *JetBrains Mono*) with Vanilla CSS custom properties and zero third-party trackers, cookies, or analytics
- **Hosting:** Azure Static Web Apps (`./out` + [`public/staticwebapp.config.json`](./public/staticwebapp.config.json)) deployed automatically via GitHub Actions

---

## Quick Start

```bash
# Install dependencies
npm ci

# Run 2018 math parity, !AIVDM codec, and security redaction tests
npm test

# Lint & TypeScript check
npm run lint

# Build 100% static production bundle into ./out
npm run build

# Serve ./out locally on http://localhost:3000
npm start
```

---

## Automated Deployment (Azure Static Web Apps)

Every push to `main` runs [`.github/workflows/azure-static-web-apps.yml`](./.github/workflows/azure-static-web-apps.yml):

1. Installs dependencies cleanly via `npm ci` on Node.js 22
2. Runs `npm run lint` (`eslint` + `tsc --noEmit`)
3. Generates the static multi-page bundle into `./out` via `npm run build`
4. Runs `npm test` (verifying 2018 Mocha math parity and scanning `./out` to guarantee zero private credentials or raw logs)
5. Uploads `./out` to **Azure Static Web Apps** using `AZURE_STATIC_WEB_APPS_API_TOKEN`

See [DEPLOYMENT.md](./DEPLOYMENT.md) for custom domain setup and manual CLI deployment options.

---

## Connect

- **GitHub:** [@ba5eem](https://github.com/ba5eem)
- **LinkedIn:** [linkedin.com/in/bmissaghi](https://www.linkedin.com/in/bmissaghi/)
- **Cyclebyte:** [Conspectus](https://conspectus.cyclebyte.dev) · [Elevé](https://eleve.cyclebyte.dev)
