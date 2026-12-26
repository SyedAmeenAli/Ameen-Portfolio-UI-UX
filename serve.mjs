// node serve.mjs [port]   serves dist the way the host will
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const T = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', webp: 'image/webp', jpg: 'image/jpeg', png: 'image/png', mp4: 'video/mp4', woff2: 'font/woff2', ico: 'image/x-icon', txt: 'text/plain', xml: 'application/xml' };
const port = +process.argv[2] || 4300, root = path.resolve('dist');
http.createServer((q, r) => {
  let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); let f = path.join(root, p);
  if (!f.startsWith(root)) { r.writeHead(403).end(); return; }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  let code = 200; if (!fs.existsSync(f)) { f = path.join(root, '404.html'); code = 404; }
  const s = fs.statSync(f), type = T[f.split('.').pop()] || 'application/octet-stream', range = /bytes=(\d+)-(\d*)/.exec(q.headers.range || '');
  if (range) { const a = +range[1], b = range[2] ? +range[2] : s.size - 1; r.writeHead(206, { 'content-type': type, 'content-range': `bytes ${a}-${b}/${s.size}`, 'accept-ranges': 'bytes', 'content-length': b - a + 1 }); fs.createReadStream(f, { start: a, end: b }).pipe(r); return; }
  r.writeHead(code, { 'content-type': type, 'content-length': s.size, 'accept-ranges': 'bytes' }); fs.createReadStream(f).pipe(r);
}).listen(port, () => console.log('http://localhost:' + port));
