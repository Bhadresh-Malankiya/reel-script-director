#!/usr/bin/env node
// node tools/check.mjs file.json [more.json]   Checks study files. Exit 1 if any fails.
import { readFileSync, readdirSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkStudy, overlap } from './rules.mjs';

const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'studies');
const files = process.argv.slice(2).filter((f) => !f.includes('*') && basename(f) !== 'reviewed.json');
let failed = false;
for (const f of files) {
  let bad;
  try {
    const raw = readFileSync(f, 'utf8');
    if (raw.length > 1_000_000) throw new Error('The file is over 1 MB.');
    const study = JSON.parse(raw);
    bad = checkStudy(study);
    // On a pull request: the study must be the sender's own.
    const author = process.env.AUTHOR;
    if (author && String(study.by).toLowerCase() !== author.toLowerCase()) bad.push(`"by" is ${study.by}, but the pull request is from ${author}.`);
    if (author && !basename(f).startsWith(`${study.date}-`)) bad.push('The file name and the date inside don\'t match.');
    if (author && Date.now() - Date.parse(study.date) > 14 * 864e5) bad.push('The study is over 14 days old. Record a fresh one.');
    if (!bad.length) {
      for (const other of readdirSync(dir).filter((x) => /^\d{4}-.*\.json$/.test(x) && x !== basename(f))) {
        if (overlap(study, JSON.parse(readFileSync(join(dir, other), 'utf8'))) >= 0.5) bad.push(`Half or more of these reels are already in ${other}.`);
      }
    }
  } catch (e) { bad = [e.message]; }
  if (bad.length) { failed = true; console.log(`✗ ${f}\n${bad.slice(0, 40).map((b) => `  - ${b}`).join('\n')}${bad.length > 40 ? `\n  ...and ${bad.length - 40} more` : ''}`); }
  else console.log(`✓ ${f}`);
}
if (!files.length) console.log('No study files yet.');
process.exit(failed ? 1 : 0);
