#!/usr/bin/env node
// The reel study. It records the window the person picks while they scroll.
// It never opens, reads, clicks or scrolls Instagram itself.
//   node tools/study.mjs start [--target 100] [--every 1.5]
//   node tools/study.mjs status
//   node tools/study.mjs pack      notes.json -> studies/<date>-<id>.json
//   node tools/study.mjs clean     deletes the pictures and notes from this computer
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkStudy, seal } from './rules.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const HOME = join(ROOT, '.study');
const SHEETS = join(HOME, 'sheets');
const STATE = join(HOME, 'session.json');
const NOTES = join(HOME, 'notes.json');
const [cmd = 'start', ...rest] = process.argv.slice(2);
const opt = (name, def) => { const i = rest.indexOf(`--${name}`); const v = i < 0 ? def : Number(rest[i + 1]); if (!Number.isFinite(v) || v <= 0) { console.error(`--${name} needs a number.`); process.exit(1); } return v; };
const load = (f, def) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : def);
const say = (s) => console.log(`Recorded ${Math.floor(s.seconds / 60)} min ${Math.round(s.seconds % 60)} s, ${s.frames} pictures on ${s.sheets} sheets, in ${relative(process.cwd(), SHEETS) || '.'}`);

if (cmd === 'start') {
  const target = Math.min(opt('target', 100), 500), every = Math.max(opt('every', 1.5), 0.5);
  mkdirSync(SHEETS, { recursive: true });
  // Starting again adds to the same study, so 500 reels can be done over several days.
  const s = load(STATE, { id: randomBytes(3).toString('hex'), seconds: 0, frames: 0, sheets: 0 });
  const save = () => writeFileSync(STATE, JSON.stringify(s, null, 2));
  save();
  const key = randomBytes(16).toString('hex');
  const page = readFileSync(join(ROOT, 'tools/recorder.html'), 'utf8').replace('"__CONFIG__"', () => JSON.stringify({ key, target, every, seconds: s.seconds }));
  const server = createServer((req, res) => {
    const end = (code, body = '', type = 'text/plain') => { res.writeHead(code, { 'content-type': `${type}; charset=utf-8`, 'cache-control': 'no-store', 'x-frame-options': 'DENY' }); res.end(body); };
    const { port } = server.address();
    if (![`localhost:${port}`, `127.0.0.1:${port}`].includes(req.headers.host)) return end(403);
    if (req.method === 'GET' && req.url === `/?${key}`) return end(200, page, 'text/html');
    if (req.method !== 'POST' || req.headers['x-key'] !== key) return end(404);
    const parts = []; let size = 0;
    req.on('data', (c) => { size += c.length; if (size > 12e6) req.destroy(); else parts.push(c); });
    req.on('end', () => {
      if (req.url === '/sheet') {
        const frames = Number(req.headers['x-frames']), seconds = Number(req.headers['x-seconds']);
        const body = Buffer.concat(parts);
        if (!Number.isInteger(frames) || frames < 1 || frames > 12 || !(seconds > 0 && seconds < 600) || body[0] !== 0xff || body[1] !== 0xd8) return end(400);
        writeFileSync(join(SHEETS, `${String(s.sheets + 1).padStart(4, '0')}.jpg`), body);
        s.sheets += 1; s.frames += frames; s.seconds = Math.round((s.seconds + seconds) * 10) / 10;
        save();
        return end(200, String(s.sheets));
      }
      if (req.url === '/done') { end(200, 'ok'); say(s); server.close(); server.closeAllConnections(); return; }
      end(404);
    });
  });
  server.listen(0, '127.0.0.1', () => {
    const url = `http://localhost:${server.address().port}/?${key}`;
    console.log(`Recorder: ${url}\nWaiting until "I'm done" is pressed on that page.`);
    if (process.env.STUDY_NO_OPEN) return;
    const [bin, args] = process.platform === 'darwin' ? ['open', [url]] : process.platform === 'win32' ? ['rundll32', ['url.dll,FileProtocolHandler', url]] : ['xdg-open', [url]];
    spawn(bin, args, { stdio: 'ignore', detached: true }).on('error', () => console.log('Open the link above in Chrome or Edge.')).unref();
  });
} else if (cmd === 'status') {
  const s = load(STATE, null);
  if (!s) console.log('No study on this computer.');
  else { say(s); console.log(`Notes written for ${load(NOTES, { reels: [] }).reels.length} reels.`); }
} else if (cmd === 'pack') {
  const s = load(STATE, null), notes = load(NOTES, null);
  if (!s || !notes) { console.error('Record first, then write .study/notes.json as STUDY.md says.'); process.exit(1); }
  const study = {
    format: 1, date: new Date().toLocaleDateString('sv-SE'), by: notes.by ?? null, country: notes.country ?? null,
    recorded: { seconds: Math.round(s.seconds), frames: s.frames },
    reels: notes.reels.map((r, i) => ({ ...r, n: i + 1 })), lessons: notes.lessons ?? [],
  };
  study.seal = seal(study);
  const bad = checkStudy(study);
  if (bad.length) { console.error(`Fix these in .study/notes.json, then pack again:\n${bad.slice(0, 40).map((b) => `- ${b}`).join('\n')}`); process.exit(1); }
  const dir = join(ROOT, 'studies');
  for (const f of readdirSync(dir)) if (f.endsWith(`-${s.id}.json`)) rmSync(join(dir, f));
  const out = join(dir, `${study.date}-${s.id}.json`);
  writeFileSync(out, `${JSON.stringify(study, null, 1)}\n`);
  console.log(relative(ROOT, out));
} else if (cmd === 'clean') {
  rmSync(HOME, { recursive: true, force: true });
  console.log('Deleted the recording and notes from this computer.');
} else { console.error('Use start, status, pack or clean.'); process.exit(1); }
