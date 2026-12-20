// Photographs every picture the pick page needs: for each question, view and cell (today, a, b), the
// snapshot page scripts/snap/<page>.html with that option drawn in by scripts/kit/mock.js, then WebP.
//   node scripts/shoot.mjs [<question id> ...]      (serves the round folder itself; needs ffmpeg on PATH)
import { createServer } from 'node:http';
import { readFileSync, existsSync, mkdirSync, unlinkSync } from 'node:fs';
import { dirname, join, resolve, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';
import { tmpdir } from 'node:os';

const ROUND = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = resolve(ROUND, '../../.claude/skills/mmp-visual-redesign/scripts');
const { load } = await import('file:///' + join(SKILL, 'picks.mjs').replace(/\\/g, '/'));
const { loadPlaywright } = await import('file:///' + join(SKILL, 'layout-sweep.mjs').replace(/\\/g, '/'));
const { TABS } = load(ROUND), only = process.argv.slice(2);

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = createServer((q, r) => {
  const f = resolve(ROUND, '.' + decodeURIComponent(q.url.split('?')[0]));
  if (!f.startsWith(ROUND) || !existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f));
});
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
const base = `http://127.0.0.1:${srv.address().port}/scripts/snap/`;

const jobs = [];
for (const t of TABS) for (const i of t.items) {
  if (only.length && !only.includes(i.id)) continue;
  for (const v of i.views) for (const key of ['today', ...i.options.map(o => o.key)]) {
    if (i.only?.[v.key] && !i.only[v.key].includes(key)) continue;
    const q = new URLSearchParams({ t: v.t, o: `${i.mock || i.id}-${key}` });   // mock.js names the drawing, data.js the question if (v.state && v.state !== 'x') q.set('s', v.state);
    jobs.push({ url: `${base}${v.page}.html?${q}`, dev: v.dev, out: join(ROUND, 'kit', `${i.id}-${key}-${v.key}.webp`) });
  }
}
mkdirSync(join(ROUND, 'kit'), { recursive: true });

const { chromium } = await loadPlaywright();
const browser = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch());
const desk = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const webp = (png, out) => new Promise((ok, no) => execFile('ffmpeg', ['-loglevel', 'error', '-y', '-i', png, '-c:v', 'libwebp', '-quality', '82', '-compression_level', '6', out], e => { unlinkSync(png); e ? no(e) : ok(); }));
const bad = [];
let n = 0;
async function worker() {
  for (let j; (j = jobs.shift());) {
    const p = await (j.dev === 'desk' ? desk : phone).newPage(), errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.goto(j.url); await p.waitForSelector('html[data-ready]');
    // Lazy images below the fold never decode: load them all, and never wait more than 3 s.
    await p.evaluate(() => Promise.race([new Promise(r => setTimeout(r, 3000)), Promise.all([document.fonts.ready, ...[...document.images].map(i => { i.loading = 'eager'; return i.decode().catch(() => {}); })])]));
    await p.waitForTimeout(150);
    const png = join(tmpdir(), `mmp-shot-${process.pid}-${n++}.png`);
    await p.screenshot({ path: png }); await p.close(); await webp(png, j.out);
    if (errs.length) bad.push(`${j.url}: ${errs.join(' | ')}`);
  }
}
const total = jobs.length;
await Promise.all(Array.from({ length: 6 }, worker));
await browser.close(); srv.close();
console.log(`${total} pictures${bad.length ? `, ${bad.length} with page errors:\n${bad.join('\n')}` : ', no page errors'}`);
if (bad.length) process.exitCode = 1;
