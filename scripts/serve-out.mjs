import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(__dirname, '..', 'out');
const PORT = Number(process.env.PORT || 3000);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

const KNOWN_TOP_PATHS = [
  '/assets/',
  '/media/',
  '/demo',
  '/architecture',
  '/engineering',
  '/history',
  '/about',
  '/hire',
  '/privacy',
  '/404',
  '/icon.svg',
  '/robots.txt',
  '/sitemap.xml',
  '/staticwebapp.config.json',
];

function resolveOutFile(rawUrlPath) {
  const tryCandidate = (relPath) => {
    const safeRel = path.normalize(relPath).replace(/^(\.\.[/\\])+/, '').replace(/^[/\\]+/, '');
    const full = path.join(OUT_DIR, safeRel);
    if (!full.startsWith(OUT_DIR)) return null;

    if (fs.existsSync(full)) {
      const st = fs.statSync(full);
      if (st.isFile()) return full;
      if (st.isDirectory()) {
        const idx = path.join(full, 'index.html');
        if (fs.existsSync(idx)) return idx;
      }
    }
    if (fs.existsSync(`${full}.html`)) {
      return `${full}.html`;
    }
    const withIdx = path.join(full, 'index.html');
    if (fs.existsSync(withIdx)) {
      return withIdx;
    }
    return null;
  };

  // 1. Direct match
  const direct = tryCandidate(rawUrlPath);
  if (direct) return { filePath: direct, statusCode: 200 };

  // 2. Proxy subpath prefix match (e.g. /proxy/3000/assets/... or /port/3000/architecture/)
  for (const marker of KNOWN_TOP_PATHS) {
    const idx = rawUrlPath.indexOf(marker);
    if (idx > 0) {
      const stripped = rawUrlPath.slice(idx);
      const subMatch = tryCandidate(stripped);
      if (subMatch) return { filePath: subMatch, statusCode: 200 };
    }
  }

  // 3. If a proxy hits /proxy/3000/ or /port/3000 (no file extension), serve root index.html so the SPA/home loads!
  if (!path.extname(rawUrlPath)) {
    const rootIndex = path.join(OUT_DIR, 'index.html');
    if (fs.existsSync(rootIndex)) {
      return { filePath: rootIndex, statusCode: 200 };
    }
  }

  // 4. Fallback 404
  return { filePath: path.join(OUT_DIR, '404.html'), statusCode: 404 };
}

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Range, Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  const { filePath, statusCode } = resolveOutFile(urlPath);

  if (!fs.existsSync(filePath)) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
    return;
  }

  const stat = fs.statSync(filePath);
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME[ext] || 'application/octet-stream';
  const cacheControl = ext === '.html' ? 'no-store, no-cache, must-revalidate' : 'public, max-age=3600';

  res.setHeader('Content-Type', contentType);
  res.setHeader('Cache-Control', cacheControl);
  res.setHeader('Accept-Ranges', 'bytes');

  const range = req.headers.range;
  if (range && statusCode === 200) {
    const match = range.match(/bytes=(\d*)-(\d*)/);
    if (match) {
      const start = match[1] ? parseInt(match[1], 10) : 0;
      const end = match[2] ? Math.min(parseInt(match[2], 10), stat.size - 1) : stat.size - 1;

      if (start >= stat.size || start > end) {
        res.writeHead(416, { 'Content-Range': `bytes */${stat.size}` });
        res.end();
        return;
      }

      const chunkSize = end - start + 1;
      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${stat.size}`,
        'Content-Length': chunkSize,
      });

      if (req.method === 'HEAD') {
        res.end();
        return;
      }
      fs.createReadStream(filePath, { start, end }).pipe(res);
      return;
    }
  }

  res.writeHead(statusCode, { 'Content-Length': stat.size });
  console.log(`[${statusCode}] ${req.method} ${req.url}`);

  if (req.method === 'HEAD') {
    res.end();
    return;
  }
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`AIS-to-AR static server listening on http://localhost:${PORT}`);
});
