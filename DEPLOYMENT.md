# AIS-to-AR by Cyclebyte — Deployment Guide (Azure Static Web Apps)

> **Important:** Nothing has been published or deployed publicly. Deploy only after explicit approval by Baseem Missaghi.

## 1. Static Export Architecture

`AIS-to-AR` builds via Vite (`vite.config.ts` + `scripts/build-static.mjs`), producing a 100% static `out/` directory with relative asset URLs, pre-rendered multi-page HTML, local `.woff2` variable fonts, and a single self-contained client bundle—requiring **zero runtime Node.js server**, **zero database**, and **zero environment secrets**.

- **Build command:** `npm run build`
- **Output directory (`output_location`):** `out`
- **Azure routing & security headers:** `public/staticwebapp.config.json` (copied into `out/staticwebapp.config.json` on build)

### Pre-Configured Security & Privacy Headers (`staticwebapp.config.json`)
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()`

---

## 2. Local Verification Before Deployment

```bash
# 1. Run mathematical parity + security redaction test suite
npm test

# 2. Run ESLint + TypeScript verification
npm run lint

# 3. Generate static production bundle into ./out
npm run build

# 4. Re-run security leak scanner against compiled ./out HTML & JS assets
npm test

# 5. Preview locally on http://localhost:3000
npm start
```

---

## 3. Deploying to Azure Static Web Apps

### Option A — Azure Static Web Apps CLI (`swa`)
```bash
npm run build
npx @azure/static-web-apps-cli deploy ./out \
  --deployment-token "$AZURE_STATIC_WEB_APPS_API_TOKEN" \
  --env production
```

### Option B — GitHub Actions Workflow (`.github/workflows/azure-static-web-apps.yml`)
When ready to publish to a dedicated public repository (e.g., `ba5eem/ais-to-ar` mapped to `ais-to-ar.cyclebyte.dev`):

1. Create a **new standalone public repository** for `/home/antigravity/pelorus` rather than making `ba5eem/logreader` public (preserving the private status of `ba5eem/logreader` and its historical logs/notes).
2. Add your `AZURE_STATIC_WEB_APPS_API_TOKEN` repository secret in GitHub.
3. Add the following workflow:

```yaml
name: Deploy AIS-to-AR to Azure Static Web Apps

on:
  push:
    branches: [main]
  pull_request:
    types: [opened, synchronize, reopened, closed]
    branches: [main]

jobs:
  build_and_deploy:
    if: github.event_name == 'push' || (github.event_name == 'pull_request' && github.event.action != 'closed')
    runs-on: ubuntu-latest
    name: Build, Audit & Deploy
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run lint
      - run: npm run build
      - run: npm test # Scans compiled ./out directory for accidental sensitive strings
      - name: Upload to Azure Static Web Apps
        uses: Azure/static-web-apps-deploy@v1
        with:
          azure_static_web_apps_api_token: ${{ secrets.AZURE_STATIC_WEB_APPS_API_TOKEN }}
          repo_token: ${{ secrets.GITHUB_TOKEN }}
          action: "upload"
          app_location: "/"
          api_location: ""
          output_location: "out"
          skip_app_build: true
```

---

## 4. Custom Domain (`ais-to-ar.cyclebyte.dev`)
1. In the Azure Portal → **Static Web App** → **Custom domains** → **+ Add** → **Custom domain on other DNS**.
2. Enter `ais-to-ar.cyclebyte.dev` and create a `CNAME` record in your `cyclebyte.dev` DNS zone pointing `ais-to-ar` to `<your-app>.azurestaticapps.net`.
3. Azure automatically provisions and renews the managed TLS certificate.
