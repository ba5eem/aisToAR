# AIS-to-AR by Cyclebyte

**Live ship radio to Augmented Reality.**

An interactive portfolio exhibition and browser simulator of my first major programming project—originally built in 2018–2019 as `logreader` in Honolulu, Hawaiʻi—fusing live 162 MHz VHF marine AIS ship transponders, Spherical Mercator geometry, and mobile Augmented Reality.

## Pages

- **Home (`/`)** — Compact 5-second overview + live interactive AIS-to-AR simulator directly above the fold, followed by the Bridge-Wing Problem comparator, 3D harbor projection, and Manim mathematical proof.
- **Architecture (`/architecture/`)** — Interactive 6-stage RF-to-AR explorer with Recruiter, Developer, and Senior Engineer lenses, plus my full 2018 Technical Dossier.
- **Engineering (`/engineering/`)** — Four case studies, pre-rendered Manim mathematical animations, PixelFX-inspired `dAISy` dual-channel LED diagnostic simulator, and honest 2018-vs-today code diffs.
- **History (`/history/`)** — Interactive 425-commit cadence across `master`, `rpi`, and `workshop`, plus how this project led into my current Cyclebyte platforms (*Conspectus* & *Spectavi*).
- **About Me (`/about/`), Hire Me (`/hire/`), & Privacy (`/privacy/`)**.

## Commands

```bash
npm test                     # Run 2018 math parity, !AIVDM codec, and security leak tests
npm run lint                 # Verify zero ESLint errors/warnings
npm run build                # Export static HTML/CSS/JS site to ./out
node scripts/serve-out.mjs   # Serve production static ./out locally on http://localhost:3000
```

See [DEPLOYMENT.md](./DEPLOYMENT.md) for Azure Static Web Apps deployment instructions.
