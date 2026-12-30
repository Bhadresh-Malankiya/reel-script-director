// Every value is put on the page as text, never as HTML.
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.filter((k) => k !== null)); return n; };
const $ = (id) => document.getElementById(id);
const full = (n) => n.toLocaleString('en-US');
const short = (n) => (n === null ? 'Not shown' : n >= 1e6 ? `${+(n / 1e6).toFixed(1)}M` : n >= 1e4 ? `${+(n / 1e3).toFixed(1)}K` : full(n));
const count = (n, one, many) => `${full(n)} ${n === 1 ? one : many}`;
const day = (d, o = { day: 'numeric', month: 'short', year: 'numeric' }) => new Date(`${d}T00:00:00Z`).toLocaleDateString('en-GB', { ...o, timeZone: 'UTC' });
const get = async (f) => { const r = await fetch(f, { cache: 'no-cache' }); if (!r.ok) throw new Error(f); return r.json(); };
const wide = (part, side = 'width') => { const i = el('i'); if (part) i.style[side] = side === 'width' ? `${part * 100}%` : `${Math.round(part * 110)}px`; else i.className = 'none'; return i; };
const row = (tag, name, sub, value, ...parts) => { const b = el('div', { className: 'bars' }, ...parts.map((p) => wide(p))); b.setAttribute('aria-hidden', 'true'); return el(tag, { className: 'row' }, el('div', {}, el('b', { textContent: name }), sub ? el('small', { textContent: sub }) : null), b, el('span', { className: 'val', textContent: value })); };
const facts = (list) => el('dl', { className: 'facts' }, ...list.map(([k, v]) => el('div', {}, el('dt', { textContent: k }), el('dd', { textContent: v }))));

// A row of buttons where one is on.
function choose(box, options, then) {
  const set = (v) => { for (const b of box.children) b.setAttribute('aria-pressed', String(b.value === v)); then(v); };
  box.replaceChildren(...options.map(([v, label]) => { const b = el('button', { type: 'button', value: v, textContent: label }); b.addEventListener('click', () => set(v)); return b; }));
  set(options[0][0]);
}

function ideas(topics) {
  const all = topics.map((t) => ({ ...t, times: t.best / t.usual }));
  choose($('idea-sort'), [['times', 'Times the usual'], ['best', 'Views']], (key) => {
    const list = [...all].sort((a, b) => b[key] - a[key]), max = list[0][key];
    $('idea-key').hidden = key === 'times';
    $('idea-list').replaceChildren(...list.map((t) => row('div', t.name, t.did, key === 'times' ? `${Math.round(t.times)}×` : short(t.best), t[key] / max, ...(key === 'times' ? [] : [t.usual / max])))
      .map((r, i) => { r.firstChild.append(el('small', { textContent: `${short(list[i].best)} views. Usually ${short(list[i].usual)}` })); return r; }));
  });
}
function hooks(list) {
  choose($('hook-sort'), [['likes', 'Likes'], ['shares', 'Shares per 100 likes']], (key) => {
    const l = [...list].sort((a, b) => b[key] - a[key]);
    $('hook-list').replaceChildren(...l.map((h) => row('div', h.name, `${h.reels} reels${key === 'likes' ? ', middle value' : ''}`, full(h[key]), h[key] / l[0][key])));
  });
}
function shapes(all) {
  let size = 'all', open = false;
  const fits = { all: () => true, short: (s) => s < 20, mid: (s) => s >= 20 && s <= 60, long: (s) => s > 60 };
  const ratio = (e) => (e.likes && e.shares ? Math.round((e.shares / e.likes) * 100) : null);
  const by = { likes: (e) => e.likes, shares: (e) => e.shares, ratio, short: (e) => -e.secs };
  const draw = () => {
    const q = $('find').value.trim().toLowerCase().split(/\s+/), key = $('shape-sort').value, val = by[key];
    const list = all.filter((e) => fits[size](e.secs) && q.every((w) => `${e.name} ${(e.steps ?? []).join(' ')} ${e.why ?? ''}`.toLowerCase().includes(w))).sort((a, b) => (val(b) ?? -Infinity) - (val(a) ?? -Infinity));
    // One very big reel would flatten all the others, so these bars use a square root scale for likes and shares.
    const num = key === 'short' ? (e) => e.secs : val, top = Math.max(...list.map((e) => num(e) ?? 0), 1);
    const part = (e) => (num(e) === null ? 0 : key === 'likes' || key === 'shares' ? Math.sqrt(num(e) / top) : num(e) / top);
    const say = (e) => (num(e) === null ? 'Hidden' : key === 'short' ? `${e.secs} s` : short(num(e)));
    $('found').textContent = list.length ? `${count(list.length, 'example', 'examples')}. Tap one to see its steps.${key === 'likes' || key === 'shares' ? ' Bars are compressed so that small reels stay visible.' : ''}` : 'Nothing found. Try another word or length.';
    $('shape-list').replaceChildren(...list.slice(0, open || q[0] ? Infinity : 8).map((e) => el('details', {}, row('summary', e.name, `About ${e.secs} seconds`, say(e), part(e)),
      e.steps ? el('ol', { className: 'steps' }, ...e.steps.map((s) => el('li', { textContent: s }))) : el('p', { className: 'why', textContent: `Why it worked, in our view: ${e.why[0].toLowerCase()}${e.why.slice(1)}.` }),
      facts([['Likes', e.likes === null ? 'Hidden' : short(e.likes)], ['Comments', short(e.comments)], ['Shares', short(e.shares)], ['Shares per 100 likes', ratio(e) === null ? 'Not known' : full(ratio(e))]]))));
    if (!q[0] && $('shape-list').firstChild) $('shape-list').firstChild.open = true;
    $('more').hidden = Boolean(open || q[0] || list.length <= 8);
    $('more').textContent = `Show all ${list.length}`;
  };
  $('find').addEventListener('input', draw); $('shape-sort').addEventListener('change', draw); $('more').addEventListener('click', () => { open = true; draw(); $('shape-list').children[8]?.firstChild.focus(); });
  choose($('length'), [['all', 'Any length'], ['short', 'Under 20 s'], ['mid', '20 to 60 s'], ['long', 'Over 60 s']], (v) => { size = v; draw(); });
}
function live(d) {
  $(d.counting ? 'live-full' : 'live-empty').hidden = false;
  if (!d.counting) return;
  let tab;
  const draw = () => {
    const key = $('live-sort').value, list = d[tab].map((x, i) => ({ ...x, place: i + 1, rate: x.hits / x.reels }));
    if (key !== 'rank') list.sort((a, b) => (b[key] ?? -1) - (a[key] ?? -1));
    const val = (x) => (key === 'rank' ? x.rate : x[key] ?? 0), top = Math.max(...list.map(val)) || 1;
    const move = (m) => (m === null ? 'First count' : m === 'new' ? 'New in the list' : m > 0 ? `Up ${m}` : m < 0 ? `Down ${-m}` : 'Same place');
    $('live-list').replaceChildren(...list.map((x) => el('details', {}, row('summary', `${x.place}. ${x.name}`, `${count(x.hits, 'hit', 'hits')} in ${count(x.reels, 'reel', 'reels')}${x.solid ? '' : ', early'}`, key === 'rank' ? `${Math.round(x.rate * 100)}%` : key === 'reels' ? full(x.reels) : x.shares === null ? '–' : full(x.shares), val(x) / top),
      facts([['Hit rate', `${Math.round(x.rate * 100)}%`], ['Shares per 100 likes', x.shares === null ? 'Not known' : full(x.shares)], ['Comments per 100 likes', x.comments === null ? 'Not known' : full(x.comments)], ['Usual length', x.secs === null ? 'Not known' : `${x.secs} s`], ['People who saw it', full(x.people)], ['Since the last study', move(x.move)]]))));
  };
  $('live-sort').addEventListener('change', draw);
  choose($('live-tabs'), [['subjects', 'Topics'], ['styles', 'Script styles'], ['openings', 'Openings'], ['kinds', 'Kinds of video']].filter(([k]) => d[k]?.length), (v) => { tab = v; draw(); });
  if (d.months.length > 1) {
    const top = Math.max(...d.months.map((m) => m.reels));
    $('growth').hidden = false;
    $('months').append(...d.months.map((m) => el('div', {}, el('b', { textContent: full(m.reels) }), wide(m.reels / top, 'height'), day(`${m.month}-01`, { month: 'short' }))));
  }
}
function story(s) {
  const best = [...s.topics].sort((a, b) => b.best / b.usual - a.best / a.usual)[0], good = s.hooks[0], bad = s.hooks.at(-1);
  const cards = [
    ['Same maker. A better idea.', `${Math.round(best.best / best.usual)}×`, 'the usual views', [`${best.name}, best reel`, best.best, short(best.best)], ['Their usual reel', best.usual, short(best.usual)]],
    ['Break a belief. Don’t just name a topic.', `${Math.round(good.likes / bad.likes)}×`, 'the likes, in a small test', ['Breaks a belief', good.likes, full(good.likes)], ['Only names a topic', bad.likes, full(bad.likes)]],
    ['Change the picture often.', '3.3 s', 'between changes in the best reels', ['Weakest 10 reels', 5.7, '5.7 s'], ['Strongest 10 reels', 3.3, '3.3 s']],
    ['Want comments? Ask for one word.', '12×', 'the comments per like', ['With an ask', 84, '84 per 100 likes'], ['Without', 7, '7 per 100 likes']],
  ];
  let at = 0;
  const show = () => {
    const [title, big, unit, a, b] = cards[at], max = Math.max(a[1], b[1]);
    const duel = ([label, n, text], low) => el('div', { className: low ? 'duel low' : 'duel' }, el('span', {}, el('span', { textContent: label }), el('b', { textContent: text })), wide(n / max));
    $('card').replaceChildren(el('h2', { textContent: title }), el('p', { className: 'big', textContent: big }), el('p', { className: 'unit', textContent: unit }), duel(a, at === 2), duel(b, at !== 2));
    $('where').textContent = `${at + 1} of ${cards.length}`;
    [...$('ticks').children].forEach((t, i) => { t.className = i <= at ? 'on' : ''; });
  };
  $('ticks').append(...cards.map(() => el('i')));
  const go = (n) => { at = (at + n + cards.length) % cards.length; show(); };
  $('next').addEventListener('click', () => go(1)); $('back').addEventListener('click', () => go(-1));
  show(); $('story').hidden = false;
}

$('copy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText($('prompt').textContent); $('copy').textContent = 'Copied'; }
  catch { getSelection().selectAllChildren($('prompt')); $('copy').textContent = 'Selected. Copy it now'; }
  setTimeout(() => { $('copy').textContent = 'Copy the prompt'; }, 2500);
});

try {
  const [d, s] = await Promise.all([get('data.json'), get('starter.json')]);
  const stat = (label, value) => el('div', {}, el('dt', { textContent: label }), el('dd', { textContent: value }));
  $('stats').append(stat('reels studied', full(151 + d.reels)), stat(d.merged === 1 ? 'study merged' : 'studies merged', full(d.merged)), stat(d.people.length === 1 ? 'person added reels' : 'people added reels', full(d.people.length)));
  $('status').textContent = d.merged ? `151 are our own. The newest study is from ${day(d.newest)}.` : 'All 151 are our own so far. Yours can be the first study.';
  story(s); live(d); ideas(s.topics); hooks(s.hooks); shapes(s.examples);
  $('pay-list').append(...s.payoff.map((p) => row('div', p.name, `${p.reels} reels, at about ${p.at} seconds`, `${p.part}%`, p.part / 100)));
  if (d.people.length) {
    $('thanks').hidden = false;
    $('people').append(...d.people.slice(0, 50).map((p) => el('li', {}, el('a', { href: `https://github.com/${encodeURIComponent(p.who)}`, textContent: p.who }), `, ${count(p.reels, 'reel', 'reels')}`)));
  }
  $('updated').textContent = `Counted on ${day(d.updated)}. This page counts again by itself after every merge.`;
} catch (e) { console.error(e); $('status').textContent = 'The numbers could not load. Reload the page to try again.'; }
