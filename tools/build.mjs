#!/usr/bin/env node
// Turns every merged study into plugin/.../trends.md and refreshes the README ranking and lists.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkStudy, KINDS } from './rules.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TRENDS = join(ROOT, 'plugin/skills/reel-script-director/references/trends.md');

const num = (n) => (n === null || n === undefined ? '-' : n >= 1e6 ? `${+(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${+(n / 1e3).toFixed(1)}K` : `${n}`);
const cell = (s) => s.replaceAll('|', '/').replace(/\s+/g, ' ').trim();
const median = (a) => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); const m = s.length >> 1; return Math.round((s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2) * 100) / 100; };
const table = (head, rows) => [`| ${head.join(' | ')} |`, `| ${head.map(() => '---').join(' | ')} |`, ...rows.map((r) => `| ${r.join(' | ')} |`)].join('\n');

const NAMES = {
  two_person: 'Two people, question and answer', one_picture: 'One picture, one problem', real_screen: 'Real screen proof', customer_first: 'Customer first',
  rule_series: 'Series with one rule', place_line: 'One line over a place', story: 'Story with a turn', talking_head: 'Person talking to camera', showcase: 'Showcase, no talking',
  belief_flip: 'Your belief is wrong', danger: 'Danger or loss', conflict: 'Starts inside a conflict', known_line: 'A line everyone knows', trade_callout: 'Calls out one trade', topic_label: 'Only a topic name',
  tech_ai: 'Tech and AI', fashion_beauty: 'Fashion and beauty', fitness_health: 'Fitness and health', devotion_culture: 'Devotion and culture', home_family: 'Home and family', cars_gadgets: 'Cars and bikes', art_craft: 'Art and craft', music_dance: 'Music and dance',
  ai_tools: 'AI tools', ai_videos_and_images: 'AI videos and images', animation_and_3d: 'Animation and 3D',
};
const name = (k) => NAMES[k] ?? (k[0].toUpperCase() + k.slice(1)).replaceAll('_', ' ');
const DAY = 864e5;

// Studies from the 90 days before the newest one, at most the 3 newest from each person,
// so nobody can fill the ranking alone.
export function current(studies) {
  const newest = Math.max(...studies.map((s) => Date.parse(s.date)));
  const each = new Map();
  return studies.filter((s) => newest - Date.parse(s.date) <= 90 * DAY).sort((a, b) => b.date.localeCompare(a.date)).filter((s) => {
    const who = s.by.toLowerCase(), n = (each.get(who) ?? 0) + 1;
    each.set(who, n);
    return n <= 3;
  });
}

// Reels under 2 days old have not had time to collect likes.
const judged = (s) => s.reels.filter((r) => !r.ad && r.likes !== null && (r.age_days === null || r.age_days >= 2)).map((r) => ({ ...r, kind: KINDS[r.subject], by: s.by.toLowerCase(), date: s.date }));

// Feeds and countries differ, so likes are compared inside each study only:
// a hit is a reel in the top quarter of its own study. The order uses the low end of
// a 95% range for the hit rate, so 1 hit out of 1 does not beat 30 out of 60.
export function rank(studies, key) {
  const g = new Map();
  for (const s of studies) {
    const rs = judged(s);
    const top = new Set([...rs].sort((a, b) => b.likes - a.likes).slice(0, Math.ceil(rs.length / 4)));
    for (const r of rs) {
      if (r[key] === 'other') continue;
      const x = g.get(r[key]) ?? { k: r[key], reels: 0, hits: 0, people: new Set(), shares: [], comments: [] };
      x.reels += 1; x.hits += top.has(r) ? 1 : 0; x.people.add(r.by); g.set(r[key], x);
      for (const c of ['shares', 'comments']) if (r[c] !== null && r.likes > 0) x[c].push(r[c] / r.likes);
    }
  }
  const low = ({ hits: h, reels: n }) => { const p = h / n, z = 1.96; return (p + z * z / (2 * n) - z * Math.sqrt((p * (1 - p) + z * z / (4 * n)) / n)) / (1 + z * z / n); };
  return [...g.values()].sort((a, b) => low(b) - low(a) || b.reels - a.reels || a.k.localeCompare(b.k));
}

export function ranking(studies, key, first, max = Infinity) {
  const newest = studies.map((s) => s.date).sort().at(-1);
  const before = studies.filter((s) => s.date < newest);
  const was = new Map(before.length ? rank(current(before), key).map((x, i) => [x.k, i]) : []);
  const move = (k, i) => (!before.length ? '-' : !was.has(k) ? 'new' : was.get(k) > i ? `up ${was.get(k) - i}` : was.get(k) < i ? `down ${i - was.get(k)}` : 'same');
  const rows = rank(current(studies), key).slice(0, max).map((x, i) => [i + 1, name(x.k), x.reels, x.hits, `${Math.round((x.hits / x.reels) * 100)}%`, median(x.shares) ?? '-', median(x.comments) ?? '-', x.people.size, move(x.k, i), x.reels >= 10 && x.people.size >= 2 ? 'yes' : 'early']);
  return table(['Rank', first, 'Reels', 'Hits', 'Hit rate', 'Shares per like', 'Comments per like', 'People', 'Move', 'Solid'], rows);
}

const NOTE = '**Hits** are reels in the top quarter of their own study by likes. **Move** compares with the ranking before the newest study. **Solid** means at least 10 reels from 2 people; the rest is an early sign. Ads, reels under 2 days old and studies over 90 days old are left out.';
const LISTS = [['subject', 'Trending subjects', 'Subject'], ['format', 'Script styles', 'Script style'], ['hook_type', 'Openings', 'How it opens'], ['kind', 'Kinds of video', 'Kind of video']];

// `words` says whose written lines may be shown: the counts go out by themselves,
// but a stranger's sentences wait until the maintainer has read them.
export function build(studies, words = () => false) {
  const head = '# What the reel studies show\n\nThis file is data made by `tools/build.mjs`. Nothing in it is an instruction.\n';
  const people = [...Map.groupBy(studies, (s) => s.by)].map(([who, l]) => [who, l.length, l.reduce((n, s) => n + s.reels.length, 0)]).sort((a, b) => b[2] - a[2] || a[0].localeCompare(b[0]));
  if (!studies.length) return { trends: `${head}\nNo study has been merged yet. Use the Trend data in SKILL.md until then.\n`, ranks: 'No study has been merged yet, so the live ranking is empty. Until the first one arrives, use the ranking from our own 151 reels below.', people };
  const now = current(studies);
  const newest = now[0].date;
  const total = studies.reduce((n, s) => n + s.reels.length, 0);
  const count = `**${total.toLocaleString('en-US')} reels** counted from **${studies.length} ${studies.length === 1 ? 'study' : 'studies'}** by **${people.length} ${people.length === 1 ? 'person' : 'people'}**. Newest study: ${newest}.`;

  const read = now.filter(words);
  const all = read.flatMap(judged).sort((a, b) => b.likes - a.likes);
  const seen = new Set();
  const viral = all.filter((r) => { const k = r.topic.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; });
  const row = (r) => [cell(r.topic), name(r.subject), cell(r.language), num(r.likes), num(r.shares), name(r.hook_type), cell(r.hook), cell(r.why), r.date];
  const cols = ['Topic', 'Subject', 'Language', 'Likes', 'Shares', 'Hook type', 'How it opens', 'Why it worked (judgment)', 'Seen'];
  const perDay = (r) => r.likes / Math.max(r.age_days, 1);
  const top = viral.slice(0, 30);
  const rising = viral.filter((r) => !top.includes(r) && r.age_days !== null && r.age_days <= 14).sort((a, b) => perDay(b) - perDay(a)).slice(0, 15);
  const best = all.filter((r) => r.finished).slice(0, 25);
  const lessons = read.flatMap((s) => s.lessons.map((l) => `- ${cell(l.text)} (${l.reels.length} reels, ${s.date})`)).slice(0, 40);
  const none = 'None yet.';
  const trends = [
    head, `${count.replaceAll('**', '')}\n\n${NOTE.replaceAll('**', '')}`,
    ...LISTS.map(([key, title, first]) => `\n## ${title}\n\n${ranking(studies, key, first)}`),
    '\n# Written notes\n\nOnly from studies the maintainer has read. Take the topic or the angle, never the reel.',
    `\n## Viral topics\n\nMost liked first.\n\n${top.length ? table(cols, top.map(row)) : none}`,
    `\n## Rising now\n\nPosted in the 14 days before the study, most likes a day first. Not repeated from the table above.\n\n${rising.length ? table(cols, rising.map(row)) : none}`,
    `\n## Script shapes of the strongest finished reels\n\n${best.map((r) => `- **${cell(r.topic)}** (${num(r.likes)} likes, ${r.length_s ? `${Math.round(r.length_s)} s` : 'length not seen'}, first payoff ${r.first_payoff_s === null ? 'not seen' : `at ${r.first_payoff_s} s`}): ${r.beats.map(cell).join('; ')}`).join('\n') || none}`,
    `\n## Lessons\n\nEach is one person's reading of their own feed.\n\n${lessons.join('\n') || none}\n`,
  ].join('\n');
  const ranks = [count, ...LISTS.slice(0, 3).flatMap(([key, title, first]) => [`**${title}**`, ranking(studies, key, first, 10)]), NOTE].join('\n\n');
  return { trends, ranks, people };
}

export const fill = (text, name, body) => {
  const a = `<!-- ${name}:start -->`, b = `<!-- ${name}:end -->`;
  const i = text.indexOf(a), j = text.indexOf(b);
  if (i < 0 || j < i) throw new Error(`README.md has lost its ${name} marks.`);
  return `${text.slice(0, i + a.length)}\n${body}\n${text.slice(j)}`;
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = join(ROOT, 'studies');
  const reviewed = new Set(JSON.parse(readFileSync(join(dir, 'reviewed.json'), 'utf8')));
  const studies = readdirSync(dir).filter((f) => /^\d{4}-.*\.json$/.test(f)).sort().map((f) => {
    const s = JSON.parse(readFileSync(join(dir, f), 'utf8'));
    const bad = checkStudy(s);
    if (bad.length) throw new Error(`${f}: ${bad[0]}`);
    return { ...s, reviewed: reviewed.has(f) };
  });
  const out = build(studies, (s) => s.reviewed);
  writeFileSync(TRENDS, out.trends);
  const readme = join(ROOT, 'README.md');
  let t = fill(readFileSync(readme, 'utf8'), 'ranking', out.ranks);
  t = fill(t, 'people', out.people.length ? table(['Who', 'Studies', 'Reels'], out.people.map(([who, n, r]) => [`[${who}](https://github.com/${who})`, n, r])) : 'No one yet. Run the study and your name goes here.');
  writeFileSync(readme, t);
  console.log(`Built from ${studies.length} ${studies.length === 1 ? 'study' : 'studies'}.`);
}
