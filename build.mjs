// node build.mjs [--watch]   src + data + public -> dist
import * as esbuild from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const OUT = 'dist';
const watch = process.argv.includes('--watch');

async function build() {
  const t = Date.now();
  // pages, scripts and styles are rebuilt; pictures are copied only when they changed, and dropped when they are gone
  for (const f of fs.existsSync(OUT) ? fs.readdirSync(OUT) : []) if (!fs.existsSync('public/' + f)) fs.rmSync(`${OUT}/${f}`, { recursive: true, force: true });
  const same = (a, b) => { try { const x = fs.statSync(a), y = fs.statSync(b); return x.size === y.size && x.mtimeMs <= y.mtimeMs; } catch { return false; } };
  const sync = (a, b) => { fs.mkdirSync(b, { recursive: true }); const keep = new Set(fs.readdirSync(a)); for (const f of fs.readdirSync(b)) if (!keep.has(f)) fs.rmSync(`${b}/${f}`, { recursive: true, force: true }); for (const f of keep) { const x = `${a}/${f}`, y = `${b}/${f}`; if (fs.statSync(x).isDirectory()) sync(x, y); else if (!same(x, y)) fs.copyFileSync(x, y); } };
  for (const f of fs.readdirSync('public')) fs.statSync('public/' + f).isDirectory() ? sync('public/' + f, `${OUT}/${f}`) : (fs.mkdirSync(OUT, { recursive: true }), fs.copyFileSync('public/' + f, `${OUT}/${f}`));
  const js = await esbuild.build({
    entryPoints: { app: 'src/app.js' }, outdir: OUT + '/js', bundle: true, format: 'esm', splitting: true,
    minify: !watch, target: 'es2022', entryNames: '[name]-[hash]', chunkNames: '[name]-[hash]', metafile: true,
  });
  const css = await esbuild.build({ entryPoints: { app: 'src/css/app.css' }, outdir: OUT + '/css', bundle: true, minify: !watch, entryNames: '[name]-[hash]', metafile: true, external: ['/fonts/*', '/img/*'] });
  const find = (m, ext) => '/' + Object.keys(m.metafile.outputs).find((k) => /\/app-[A-Z0-9]+\./.test(k) && k.endsWith(ext)).replace(OUT + '/', '');
  const assets = { js: find(js, '.js'), css: find(css, '.css') };
  const bust = '?t=' + Date.now();
  const { pages } = await import(pathToFileURL(path.resolve('src/html/index.mjs')).href + bust);
  const list = pages(assets);
  for (const [url, html] of list) {
    const f = path.join(OUT, url.endsWith('.html') ? url : url + '/index.html');
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, html);
  }
  const site = 'https://ameen-portfolio-sable.vercel.app';
  fs.writeFileSync(OUT + '/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${list.filter(([u]) => !u.endsWith('.html')).map(([u]) => `<url><loc>${site}${u === '/' ? '' : u}</loc></url>`).join('')}</urlset>`);
  fs.writeFileSync(OUT + '/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${site}/sitemap.xml\n`);
  console.log(`built ${list.length} pages in ${Date.now() - t} ms`);
}

await build();
if (watch) {
  let q; const again = () => { clearTimeout(q); q = setTimeout(() => build().catch((e) => console.error(e.message)), 120); };
  for (const d of ['src', 'data', 'public']) fs.watch(d, { recursive: true }, again);
}
