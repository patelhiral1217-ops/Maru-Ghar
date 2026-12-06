/* Minimal dependency-free static server for the Maru Ghar web build.
   Serves the Firebase Hosting directory (www/) on the deployment port, binds to
   0.0.0.0, and keeps the same clean-URL behaviour the site expects:
   /privacy → privacy.html, unknown routes fall back to index.html. */
'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, 'www');
const PORT = Number(process.env.PORT || 3000);
const HOST = '0.0.0.0';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.pdf': 'application/pdf',
  '.apk': 'application/vnd.android.package-archive',
  '.zip': 'application/zip'
};

function safeJoin(base, target) {
  const resolved = path.resolve(base, '.' + path.posix.normalize('/' + target));
  return resolved.startsWith(base + path.sep) || resolved === base ? resolved : null;
}

function send(res, status, body, type) {
  res.writeHead(status, {
    'Content-Type': type || 'text/plain; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin'
  });
  res.end(body);
}

function fileFor(pathname) {
  const clean = decodeURIComponent(pathname.split('?')[0].split('#')[0]);
  const candidates = [];
  if (clean.endsWith('/')) candidates.push(clean + 'index.html');
  else {
    candidates.push(clean);
    candidates.push(clean + '.html');
    candidates.push(clean + '/index.html');
  }
  for (const candidate of candidates) {
    const full = safeJoin(ROOT, candidate);
    if (!full) continue;
    try {
      const stat = fs.statSync(full);
      if (stat.isFile()) return { full, stat };
    } catch (_) { /* try the next candidate */ }
  }
  return null;
}

const server = http.createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return send(res, 405, 'Method Not Allowed');
  }
  let hit = null;
  try { hit = fileFor(req.url || '/'); } catch (_) { hit = null; }

  if (!hit) {
    const fallback = safeJoin(ROOT, 'index.html');
    if (!fallback) return send(res, 404, 'Not Found');
    return fs.readFile(fallback, (err, data) => {
      if (err) return send(res, 404, 'Not Found');
      res.writeHead(200, {
        'Content-Type': TYPES['.html'],
        'Cache-Control': 'no-cache',
        'X-Content-Type-Options': 'nosniff'
      });
      if (req.method === 'HEAD') return res.end();
      res.end(data);
    });
  }

  const ext = path.extname(hit.full).toLowerCase();
  const type = TYPES[ext] || 'application/octet-stream';
  const immutable = /\.(png|jpg|jpeg|webp|gif|svg|ico|woff2?|ttf|mp4|webm)$/.test(ext);
  res.writeHead(200, {
    'Content-Type': type,
    'Content-Length': hit.stat.size,
    'Cache-Control': immutable ? 'public, max-age=604800' : 'no-cache',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin'
  });
  if (req.method === 'HEAD') return res.end();
  fs.createReadStream(hit.full).on('error', () => res.end()).pipe(res);
});

server.listen(PORT, HOST, () => {
  console.log('Maru Ghar static server listening on http://' + HOST + ':' + PORT);
});
