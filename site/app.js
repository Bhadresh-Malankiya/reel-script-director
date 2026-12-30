// Every value is put on the page as text, never as HTML.
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const short = (n) => n >= 1e6 ? `${+(n / 1e6).toFixed(1)}M` : n >= 1e4 ? `${+(n / 1e3).toFixed(1)}K` : n.toLocaleString('en-US');
const count = (n, one, many) => `${n.toLocaleString('en-US')} ${n === 1 ? one : many}`;
const day = (d) => new Date(`${d}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const get = async (f) => { const r = await fetch(f, { cache: 'no-cache' }); if (!r.ok) throw new Error(f); return r.json(); };

function bar(part) {
  const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg'), rect = document.createElementNS(ns, 'rect');
  svg.setAttribute('aria-hidden', 'true');
  for (const [k, v] of Object.entries({ width: part ? `${Math.max(part * 100, .8)}%` : 0, height: 12, rx: 4 })) rect.setAttribute(k, v);
  svg.append(rect);
  return svg;
}
function chart(title, columns, rows) {
  const max = Math.max(...rows.map((r) => r.value), 0) || 1;
  return el('div', { className: 'card' }, el('h3', { textContent: title }), el('table', {},
    el('thead', {}, el('tr', {}, ...columns.map((c) => el('th', { scope: 'col', textContent: c })))),
    el('tbody', {}, ...rows.map((r, i) => el('tr', { title: `${r.name}: ${r.text}. ${r.more}` },
      el('th', { scope: 'row', textContent: `${i + 1}. ${r.name}` }),
      el('td', {}, el('div', { className: 'bar' }, bar(r.value / max), el('b', { textContent: r.text }))),
      el('td', { className: 'more', textContent: r.more }))))));
}
const live = (rows) => rows.map((r) => ({ name: r.name, value: r.hits / r.reels, text: `${Math.round(100 * r.hits / r.reels)}%`, more: `${r.hits} of ${count(r.reels, 'reel', 'reels')}${r.solid ? '' : ' · early'}` }));
const first = (rows) => rows.map(([name, value, more]) => ({ name, value, text: short(value), more }));

const $ = (id) => document.getElementById(id);
$('copy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText($('prompt').textContent); $('copy').textContent = 'Copied'; }
  catch { getSelection().selectAllChildren($('prompt')); $('copy').textContent = 'Selected. Copy it now'; }
  setTimeout(() => { $('copy').textContent = 'Copy the prompt'; }, 2500);
});

try {
  const [d, s] = await Promise.all([get('data.json'), get('starter.json')]);
  const tile = (label, value) => el('div', {}, el('dt', { textContent: label }), el('dd', { textContent: value }));
  $('tiles').append(tile('Reels studied', short(151 + d.reels)), tile('Studies merged', short(d.merged)), tile('People who added reels', short(d.people.length)), tile('Newest study', d.newest ? day(d.newest) : 'None yet'));
  $('status').textContent = d.merged ? `151 reels are our own. ${count(d.reels, 'reel was', 'reels were')} added by people, and ${d.counting.toLocaleString('en-US')} of those count now.` : '151 reels are our own. No one has added a study yet, so you can be the first.';
  if (d.counting) {
    $('live').hidden = false;
    $('live-charts').append(...[['Topics', d.subjects], ['Script styles', d.styles], ['Openings', d.openings]].filter(([, r]) => r.length).map(([t, r]) => chart(t, ['Name', 'Hit rate', 'Reels'], live(r))));
  }
  $('starter').append(chart('Script styles, by likes of the example', ['Style', 'Likes', 'How it goes'], first(s.styles)), chart('Topics, by views of the best reel', ['Topic', 'Views', 'What it did'], first(s.topics)));
  if (d.people.length) {
    $('thanks').hidden = false;
    $('people').append(...d.people.slice(0, 50).map((p) => el('li', {}, el('a', { href: `https://github.com/${encodeURIComponent(p.who)}`, textContent: p.who }), ` · ${count(p.reels, 'reel', 'reels')}`)));
  }
  $('updated').textContent = `Counted on ${day(d.updated)}. It counts again after every merge.`;
} catch { $('status').textContent = 'The numbers could not load. Reload the page to try again.'; }
