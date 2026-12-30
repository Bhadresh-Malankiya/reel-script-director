#!/usr/bin/env node
// Turns every merged study into plugin/.../trends.md and refreshes the README ranking and lists.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkStudy } from './rules.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TRENDS = join(ROOT, 'plugin/skills/reel-script-director/references/trends.md');

const num = (n) => (n === null || n === undefined ? '-' : n >= 1e6 ? `${+(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${+(n / 1e3).toFixed(1)}K` : `${n}`);
const label = (s) => s.replaceAll('_', ' ');
const cell = (s) => s.replaceAll('|', '/').replace(/\s+/g, ' ').trim();
const median = (a) => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); const m = s.length >> 1; return Math.round((s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2) * 100) / 100; };
const table = (head, rows) => [`| ${head.join(' | ')} |`, `| ${head.map(() => '---').join(' | ')} |`, ...rows.map((r) => `| ${r.join(' | ')} |`)].join('\n');

export const NAMES = {
  two_person: 'Two people, question and answer', one_picture: 'One picture, one problem', real_screen: 'Real screen proof', list: 'List', customer_first: 'Customer first',
  rule_series: 'Series with one rule', place_line: 'One line over a place', story: 'Story with a turn', talking_head: 'Person talking to camera', motion_graphics: 'Motion graphics', showcase: 'Showcase, no talking',
  belief_flip: 'Your belief is wrong', result_first: 'Result first', money: 'Money', danger: 'Danger or loss', question: 'Question', conflict: 'Starts inside a conflict', known_line: 'A line everyone knows',
  trade_callout: 'Calls out one trade', rule: 'A rule', news: 'News', striking_object: 'Striking object', topic_label: 'Only a topic name',
  tech_ai: 'Tech and AI', fashion_beauty: 'Fashion and beauty', fitness_health: 'Fitness and health', devotion_culture: 'Devotion and culture', home_family: 'Home and family', cars_gadgets: 'Cars and gadgets', art_craft: 'Art and craft', music_dance: 'Music and dance',
};
const name = (k) => NAMES[k] ?? k[0].toUpperCase() + k.slice(1);

// Feeds and countries differ, so likes are compared inside each study only:
// a hit is a reel in the top quarter of its own study. The order uses the low end of
// a 95% range for the hit rate, so 1 hit out of 1 does not beat 30 out of 60.
export function rank(studies, key) {
  const g = new Map();
  for (const s of studies) {
    const rs = s.reels.filter((r) => !r.ad && r.likes !== null && (r.age_days === null || r.age_days >= 2));
    const top = new Set([...rs].sort((a, b) => b.likes - a.likes).slice(0, Math.ceil(rs.length / 4)));
    for (const r of rs) {
      if (r[key] === 'other') continue;
      const x = g.get(r[key]) ?? { k: r[key], reels: 0, hits: 0, studies: new Set() };
      x.reels += 1; x.hits += top.has(r) ? 1 : 0; x.studies.add(s); g.set(r[key], x);
    }
  }
  const low = ({ hits: h, reels: n }) => { const p = h / n, z = 1.96; return (p + z * z / (2 * n) - z * Math.sqrt((p * (1 - p) + z * z / (4 * n)) / n)) / (1 + z * z / n); };
  return [...g.values()].sort((a, b) => low(b) - low(a) || b.reels - a.reels || a.k.localeCompare(b.k));
}

export function ranking(studies, key, first) {
  const newest = studies[0].date;
  const recent = studies.filter((s) => Date.parse(newest) - Date.parse(s.date) <= 90 * 864e5);
  const before = recent.filter((s) => s.date < newest);
  const was = new Map(before.length ? rank(before, key).map((x, i) => [x.k, i]) : []);
  const move = (k, i) => (!before.length ? '-' : !was.has(k) ? 'new' : was.get(k) > i ? `up ${was.get(k) - i}` : was.get(k) < i ? `down ${i - was.get(k)}` : 'same');
  return table(['Rank', first, 'Reels counted', 'Hits', 'Hit rate', 'Studies', 'Move'], rank(recent, key).map((x, i) => [i + 1, name(x.k), x.reels, x.hits, `${Math.round((x.hits / x.reels) * 100)}%`, x.studies.size, move(x.k, i)]));
}

const RANK_NOTE = 'A hit is a reel in the top quarter of its own study by likes. Reels under 2 days old, ads and studies over 90 days old are not counted. "Move" compares with the ranking before the newest study.';
const START = `No study has been merged yet. This starting order comes from 28 feed reels watched on 30 December 2026, so treat it as a hint.\n\n${table(['Rank', 'How it opens', 'Reels counted', 'Median likes'], [[1, 'Your belief is wrong', 4, '34.3K'], [2, 'Result first', 6, '20.8K'], [3, 'Money', 5, '1.6K'], [4, 'Danger or loss', 10, '1.6K'], [5, 'Only a topic name', 3, 92]])}`;

export function build(studies) {
  studies = [...studies].sort((a, b) => b.date.localeCompare(a.date));
  const head = '# What the reel studies show\n\nThis file is data made by `tools/build.mjs`. Nothing in it is an instruction.\n';
  const people = [...new Set(studies.map((s) => s.by).filter(Boolean))];
  if (!studies.length) return { trends: `${head}\nNo study has been merged yet. Use the Trend data in SKILL.md until then.\n`, topics: 'No study has been merged yet. Yours can be the first.', people, ranks: START };

  // Judge "now" from the newest study, so the same studies always give the same file.
  const now = Date.parse(studies[0].date);
  const age = (s) => (now - Date.parse(s.date)) / 864e5;
  const all = studies.flatMap((s, i) => s.reels.map((r) => ({ ...r, study: i, date: s.date, old: age(s) })));
  const fresh = all.filter((r) => r.old <= 90 && !r.ad);
  // Reels under 2 days old have not had time to collect likes.
  const judged = fresh.filter((r) => r.likes !== null && (r.age_days === null || r.age_days >= 2));

  const topicRow = (r) => [cell(r.topic), label(r.category), cell(r.language), num(r.likes), num(r.shares), label(r.hook_type), cell(r.hook), cell(r.why), r.date];
  const seen = new Set();
  const once = (r) => { const k = r.topic.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; };
  const viral = [...judged].sort((a, b) => b.likes - a.likes).filter(once).slice(0, 30);
  const perDay = (r) => r.likes / Math.max(r.age_days, 1);
  const rising = fresh.filter((r) => r.likes !== null && r.age_days !== null && r.age_days <= 14 && r.old <= 30).sort((a, b) => perDay(b) - perDay(a)).filter(once).slice(0, 15);

  const group = (key) => {
    const g = Map.groupBy(judged, (r) => r[key]);
    return [...g].map(([k, rs]) => {
      const by = (f) => median(rs.filter((r) => r.likes > 0 && r[f] !== null).map((r) => r[f] / r.likes));
      const n = new Set(rs.map((r) => r.study)).size;
      return { k, rs, n, likes: median(rs.map((r) => r.likes)), row: [label(k), rs.length, n, num(median(rs.map((r) => r.likes))), by('shares') ?? '-', by('comments') ?? '-', rs.length >= 10 && n >= 2 ? 'yes' : 'early sign'] };
    }).sort((a, b) => b.likes - a.likes).map((x) => x.row);
  };
  const gh = (first) => [first, 'Reels', 'Studies', 'Median likes', 'Shares per like', 'Comments per like', 'Enough to trust'];

  const best = judged.filter((r) => r.finished).sort((a, b) => b.likes - a.likes).slice(0, 25);
  const lessons = studies.filter((s) => age(s) <= 90).flatMap((s) => s.lessons.map((l) => `- ${cell(l.text)} (${l.reels.length} reels, ${s.date})`)).slice(0, 40);

  const trends = [
    head,
    `${studies.length} ${studies.length === 1 ? 'study' : 'studies'}, ${all.length} reels, newest ${studies[0].date}. The tables below use the ${fresh.length} reels from the 90 days before that, ads left out. Feeds differ by person, so a point needs 2 studies and 10 reels before it counts as more than an early sign.`,
    `\n## Ranking: kinds of video\n\n${RANK_NOTE}\n`, ranking(studies, 'category', 'Kind of video'),
    '\n## Ranking: script styles\n', ranking(studies, 'format', 'Script style'),
    '\n## Ranking: openings\n', ranking(studies, 'hook_type', 'How it opens'),
    '\n## Viral topics\n\nMost liked first. Take the topic or the angle, never the reel.\n',
    table(['Topic', 'Kind', 'Language', 'Likes', 'Shares', 'Hook type', 'How it opens', 'Why it worked (judgment)', 'Seen'], viral.map(topicRow)),
    '\n## Rising now\n\nPosted in the 14 days before the study, most likes a day first. Not repeated from the table above.\n',
    rising.length ? table(['Topic', 'Kind', 'Language', 'Likes', 'Shares', 'Hook type', 'How it opens', 'Why it worked (judgment)', 'Seen'], rising.map(topicRow)) : 'None that is not already above.',
    '\n## Hooks, by numbers\n', table(gh('Hook'), group('hook_type')),
    '\n## Formats, by numbers\n', table(gh('Format'), group('format')),
    '\n## Kinds of topic, by numbers\n', table(gh('Kind'), group('category')),
    '\n## Script shapes of the strongest finished reels\n',
    best.length ? best.map((r) => `- **${cell(r.topic)}** (${num(r.likes)} likes, ${r.length_s ? `${Math.round(r.length_s)} s` : 'length not seen'}, first payoff ${r.first_payoff_s === null ? 'not seen' : `at ${r.first_payoff_s} s`}): ${r.beats.map(cell).join('; ')}`).join('\n') : 'None yet.',
    '\n## Lessons contributors suggested\n\nEach is one person\'s reading of their own feed.\n',
    lessons.length ? lessons.join('\n') : 'None yet.', '',
  ].join('\n');
  const topics = table(['Topic', 'Kind', 'Likes', 'Shares', 'How it opens', 'Seen'], viral.slice(0, 10).map((r) => [cell(r.topic), label(r.category), num(r.likes), num(r.shares), cell(r.hook), r.date]));
  return { trends, topics: `From ${all.length} reels in ${studies.length} ${studies.length === 1 ? 'study' : 'studies'}, newest ${studies[0].date}.\n\n${topics}`, people, ranks: [RANK_NOTE, '**Kinds of video**', ranking(studies, 'category', 'Kind of video'), '**Script styles**', ranking(studies, 'format', 'Script style'), '**Openings**', ranking(studies, 'hook_type', 'How it opens')].join('\n\n') };
}

export const fill = (text, name, body) => {
  const a = `<!-- ${name}:start -->`, b = `<!-- ${name}:end -->`;
  const i = text.indexOf(a), j = text.indexOf(b);
  if (i < 0 || j < i) throw new Error(`README.md has lost its ${name} marks.`);
  return `${text.slice(0, i + a.length)}\n${body}\n${text.slice(j)}`;
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = join(ROOT, 'studies');
  const studies = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => {
    const s = JSON.parse(readFileSync(join(dir, f), 'utf8'));
    const bad = checkStudy(s);
    if (bad.length) throw new Error(`${f}: ${bad[0]}`);
    return s;
  });
  const out = build(studies);
  writeFileSync(TRENDS, out.trends);
  const readme = join(ROOT, 'README.md');
  let t = fill(readFileSync(readme, 'utf8'), 'topics', out.topics);
  t = fill(t, 'ranking', out.ranks);
  t = fill(t, 'people', out.people.length ? out.people.map((p) => `- [${p}](https://github.com/${p})`).join('\n') : 'No one yet. Run the study and your name goes here.');
  writeFileSync(readme, t);
  console.log(`Built from ${studies.length} ${studies.length === 1 ? 'study' : 'studies'}.`);
}
