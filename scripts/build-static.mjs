import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build as viteBuild } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'out');
const SSR_DIR = path.join(ROOT, '.ssr-temp');

const PAGES = [
  {
    route: '/',
    outFile: 'index.html',
    depth: 0,
    title: 'AIS-to-AR by Cyclebyte — Live Ship Radio to Augmented Reality',
    description:
      'My first major engineering project (originally logreader, 2018–2019): decoding live 162 MHz VHF marine AIS ship transponders on a Raspberry Pi and projecting vessels into mobile Augmented Reality.',
  },
  {
    route: '/demo/',
    outFile: 'demo/index.html',
    depth: 1,
    title: 'Interactive AIS-to-AR Simulator · AIS-to-AR by Cyclebyte',
    description:
      'Live browser simulation running a faithful TypeScript port of my 2018 logreader Spherical Mercator, Haversine, and MMSI-sharding functions over synthetic !AIVDM packets.',
  },
  {
    route: '/architecture/',
    outFile: 'architecture/index.html',
    depth: 1,
    title: 'Architecture & Technical Dossier · AIS-to-AR by Cyclebyte',
    description:
      'Interactive six-stage architecture explorer with Recruiter, Developer, and Senior Engineer lenses, plus the technical dossier for my AIS-to-AR (logreader) codebase.',
  },
  {
    route: '/engineering/',
    outFile: 'engineering/index.html',
    depth: 1,
    title: 'Engineering Challenges & How I Evolved · AIS-to-AR by Cyclebyte',
    description:
      'Four technical case studies from my AIS-to-AR (logreader) codebase—6-bit !AIVDM unpacking, 64,119-ship sharding on a Pi Zero W, outdoor AR scaling, and honest 2018-vs-today diffs.',
  },
  {
    route: '/history/',
    outFile: 'history/index.html',
    depth: 1,
    title: 'Development History — 425 Commits & Lineage · AIS-to-AR by Cyclebyte',
    description:
      'Interactive historical record of my logreader (AIS-to-AR) codebase across master, rpi, and workshop (Apr 2018 – Jan 2019), and how it led into Cyclebyte.',
  },
  {
    route: '/about/',
    outFile: 'about/index.html',
    depth: 1,
    title: 'About Me — Baseem Missaghi (Cyclebyte) · AIS-to-AR by Cyclebyte',
    description:
      'I build software across embedded telemetry, cloud infrastructure, DevOps automation, and spatial interfaces—starting with AIS-to-AR (logreader) and continuing under Cyclebyte.',
  },
  {
    route: '/hire/',
    outFile: 'hire/index.html',
    depth: 1,
    title: 'Hire Me — Systems, Cloud & Full-Stack Software Engineer · AIS-to-AR by Cyclebyte',
    description:
      'Looking for an engineer who ships across hardware telemetry, cloud infrastructure, DevOps, and full-stack product? Here is what my work proves and how to reach me.',
  },
  {
    route: '/privacy/',
    outFile: 'privacy/index.html',
    depth: 1,
    title: 'Privacy & Data Policy · AIS-to-AR by Cyclebyte',
    description:
      'AIS-to-AR by Cyclebyte collects zero personal data, uses zero cookies or analytics, and runs 100% synthetic maritime telemetry in your browser.',
  },
  {
    route: '/404/',
    outFile: '404.html',
    depth: 0,
    title: '404 — Bearing Out of Sector · AIS-to-AR by Cyclebyte',
    description: 'The requested coordinate lies outside the 3-mile visibility horizon.',
  },
  {
    route: '/404/',
    outFile: '404/index.html',
    depth: 1,
    title: '404 — Bearing Out of Sector · AIS-to-AR by Cyclebyte',
    description: 'The requested coordinate lies outside the 3-mile visibility horizon.',
  },
];

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

async function run() {
  console.log('1/3 Building client IIFE bundle & assets into ./out ...');
  await viteBuild({
    root: ROOT,
    configFile: path.join(ROOT, 'vite.config.ts'),
  });

  console.log('2/3 Building temporary SSR bundle for static HTML pre-rendering ...');
  await viteBuild({
    root: ROOT,
    configFile: path.join(ROOT, 'vite.config.ts'),
    build: {
      ssr: path.join(ROOT, 'src/ssr-entry.tsx'),
      outDir: SSR_DIR,
      emptyOutDir: true,
    },
  });

  const assetsDir = path.join(OUT_DIR, 'assets');
  const assetFiles = fs.readdirSync(assetsDir);
  const jsFile = assetFiles.find((f) => f.startsWith('app-') && f.endsWith('.js'));
  const cssFile = assetFiles.find((f) => f.endsWith('.css'));

  if (!jsFile || !cssFile) {
    throw new Error(`Missing built JS (${jsFile}) or CSS (${cssFile}) in out/assets`);
  }

  const ssrFiles = fs.readdirSync(SSR_DIR);
  const ssrEntry = ssrFiles.find((f) => f.startsWith('ssr-entry') && (f.endsWith('.js') || f.endsWith('.mjs')));
  if (!ssrEntry) {
    throw new Error('Missing SSR entry in .ssr-temp');
  }

  const { renderRouteHtml } = await import(pathToFileURL(path.join(SSR_DIR, ssrEntry)).href);

  console.log('3/3 Pre-rendering static multi-page HTML files ...');
  for (const page of PAGES) {
    const prefix = page.depth === 0 ? '.' : '..';
    const appHtml = renderRouteHtml(page.route, page.depth);
    const fullHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="theme-color" content="#081018" />
  <title>${escapeHtml(page.title)}</title>
  <meta name="description" content="${escapeHtml(page.description)}" />
  <meta name="robots" content="index, follow" />
  <meta property="og:title" content="${escapeHtml(page.title)}" />
  <meta property="og:description" content="${escapeHtml(page.description)}" />
  <meta property="og:site_name" content="AIS-to-AR by Cyclebyte" />
  <meta property="og:type" content="website" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtml(page.title)}" />
  <meta name="twitter:description" content="${escapeHtml(page.description)}" />
  <link rel="icon" href="${prefix}/icon.svg" type="image/svg+xml" />
  <link rel="stylesheet" href="${prefix}/assets/${cssFile}" />
</head>
<body>
  <div id="app-root">${appHtml}</div>
  <script id="ais-app-bundle" defer src="${prefix}/assets/${jsFile}"></script>
</body>
</html>
`;

    const targetPath = path.join(OUT_DIR, page.outFile);
    fs.mkdirSync(path.dirname(targetPath), { recursive: true });
    fs.writeFileSync(targetPath, fullHtml, 'utf8');
  }

  // Generate robots.txt and sitemap.xml
  fs.writeFileSync(
    path.join(OUT_DIR, 'robots.txt'),
    `User-agent: *\nAllow: /\nSitemap: https://ais-to-ar.cyclebyte.dev/sitemap.xml\n`,
    'utf8'
  );

  const sitemapRoutes = ['/', '/demo/', '/architecture/', '/engineering/', '/history/', '/about/', '/hire/', '/privacy/'];
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapRoutes
  .map((r) => `  <url><loc>https://ais-to-ar.cyclebyte.dev${r}</loc></url>`)
  .join('\n')}
</urlset>
`;
  fs.writeFileSync(path.join(OUT_DIR, 'sitemap.xml'), sitemapXml, 'utf8');

  fs.rmSync(SSR_DIR, { recursive: true, force: true });
  console.log(`Static export complete: ${PAGES.length} HTML files emitted to ./out (${jsFile}, ${cssFile})`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
