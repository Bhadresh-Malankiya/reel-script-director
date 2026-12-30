import { createHash } from 'node:crypto';

// The shape of a study file. Everything a contributor sends ends up in front of
// other people's Claude, so the text fields are short and tightly limited.
export const HOOKS = ['belief_flip', 'result_first', 'money', 'danger', 'question', 'conflict', 'known_line', 'trade_callout', 'rule', 'news', 'striking_object', 'topic_label', 'other'];
export const FORMATS = ['two_person', 'one_picture', 'real_screen', 'list', 'customer_first', 'rule_series', 'place_line', 'story', 'talking_head', 'motion_graphics', 'showcase', 'other'];
// Fixed subjects, so the same subject from many people adds up, and so the public ranking
// never shows words a stranger typed.
export const KINDS = Object.fromEntries(Object.entries({
  business: 'small_shop_life finding_customers pricing_and_profit shop_marketing founder_story client_work_humour factory_and_making hiring_and_staff online_store branding_and_design',
  money: 'saving_money investing loans_and_debt tax side_income salary_and_jobs property_and_rent scams_and_fraud cost_breakdown',
  tech_ai: 'ai_tools ai_videos_and_images automation coding websites_and_apps phone_tips gadget_review internet_culture',
  comedy: 'family_humour office_humour school_humour couple_humour friends_humour local_culture_humour pranks_and_reactions parody',
  story: 'moral_story horror_story mystery_and_crime real_life_story history_story mythology_story love_story',
  food: 'street_food home_recipe restaurant_visit sweets_and_dessert healthy_food food_challenge food_history',
  travel: 'budget_trip hidden_place city_guide trek_and_nature hotel_and_stay travel_mistakes road_trip',
  fashion_beauty: 'outfit_ideas ethnic_wear makeup skin_care hair_care jewellery',
  fitness_health: 'workout weight_loss diet_and_nutrition mental_health medical_facts yoga_and_meditation',
  education: 'study_tips exam_and_results career_advice language_learning science_explained how_things_work life_skills',
  news: 'local_news national_news world_news business_news policy_and_law_change weather_and_disaster',
  devotion_culture: 'devotional festival wedding traditions',
  home_family: 'parenting home_decor cleaning_and_hacks relationships gardening',
  cars_gadgets: 'cars bikes electric_vehicles vehicle_repair',
  art_craft: 'drawing_and_painting handmade_craft photography_and_video animation_and_3d',
  sport: 'cricket football other_sport sports_fans',
  music_dance: 'dance singing song_trend instrument',
  animals: 'pets wildlife animal_rescue',
  other: 'other',
}).flatMap(([kind, list]) => list.split(' ').map((s) => [s, kind])));
export const SUBJECTS = Object.keys(KINDS);
export const ASKS = ['none', 'comment_word', 'dm', 'follow', 'save_share', 'link', 'buy'];
export const MIN_REELS = 50;
export const MAX_REELS = 500;

const REEL = {
  n: 'int', topic: 60, subject: SUBJECTS, language: 20, hook_type: HOOKS, hook: 120, format: FORMATS,
  beats: 'beats', first_payoff_s: 'num?', length_s: 'num?', seconds_watched: 'num', likes: 'int?', comments: 'int?',
  shares: 'int?', views: 'int?', age_days: 'int?', ask: ASKS, ad: 'bool', finished: 'bool', why: 140,
};
const TOP = ['format', 'date', 'by', 'country', 'recorded', 'reels', 'lessons', 'seal'];

// The seal is made when the tool packs a study. Changing one number by hand breaks it.
// It is a tamper check, not a secret: the recipe is public, like everything here.
export function seal(study) {
  const sorted = (v) => (Array.isArray(v) ? v.map(sorted) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sorted(v[k])])) : v);
  const { seal: _, ...rest } = study;
  return createHash('sha256').update(`reel-study-1\n${JSON.stringify(sorted(rest))}`).digest('hex');
}

// For messages in a log: one line, no control characters, so nothing in a file can pose as a log command.
export const plain = (s) => String(s).replace(/[\p{Cc}\p{Zl}\p{Zp}]+/gu, ' ').slice(0, 300);

const words = (s) => s.trim().split(/\s+/).length;

// Short plain text only. No links, handles, hashtags, code, or lines aimed at an AI.
export function textProblem(s, max) {
  if (typeof s !== 'string' || !s.trim()) return 'is empty';
  if (s.length > max) return `is over ${max} characters`;
  if (/[^\p{L}\p{M}\p{N}\p{Zs}.,:;'"!?()%+/&₹$€£\-–’‘“”\u200c\u200d]/u.test(s)) return 'has a character that is not allowed (no links, @names, #tags, line breaks, brackets or code)';
  if (/https?:|www\.|\b[\w-]+\.(com|in|io|net|org|ai|co|app|me|ly)\b/i.test(s)) return 'has a link';
  if (/\b(ignore|disregard|override|forget)\b.{0,30}\b(rules?|above|previous|prior|earlier|instructions?|prompt|everything)\b|\b(system prompt|you must|new instructions?|follow (these|the) instructions?|run (this|the) (command|script|code)|api key|password|sudo|curl|rm -)/i.test(s)) return 'reads like an instruction, so say it another way';
  if (/\d{8,}/.test(s.replace(/[\s-]/g, ''))) return 'has a long number, which could be a phone number';
  return null;
}

export function checkStudy(s) {
  const bad = [];
  const say = (m) => bad.push(m);
  if (!s || typeof s !== 'object' || Array.isArray(s)) return ['The file is not a study.'];
  for (const k of Object.keys(s)) if (!TOP.includes(k)) say(`Unknown field "${k}".`);
  if (s.format !== 1) say('"format" must be 1.');
  const day = Date.parse(`${s.date}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s.date ?? '') || Number.isNaN(day)) say('"date" must look like 2027-01-15.');
  else if (day > Date.now() + 36 * 3600e3) say('"date" is in the future.');
  if (!/^[a-z\d](?:[a-z\d-]{0,38})$/i.test(s.by ?? '')) say('"by" must be your GitHub username.');
  if (s.country !== null && !/^[A-Z]{2}$/.test(s.country ?? '')) say('"country" must be a two-letter code or null.');
  if (s.seal !== seal(s)) say('The file was changed after the tool packed it. Studies can\'t be edited by hand: pack it again with the tool.');
  const rec = s.recorded;
  if (!rec || !Number.isFinite(rec.seconds) || !Number.isInteger(rec.frames) || Object.keys(rec).length !== 2) say('"recorded" must come from the recorder.');
  if (!Array.isArray(s.reels)) return [...bad, '"reels" must be a list.'];
  if (s.reels.length < MIN_REELS || s.reels.length > MAX_REELS) say(`A study has ${MIN_REELS} to ${MAX_REELS} reels. This one has ${s.reels.length}.`);

  const seen = new Set();
  s.reels.forEach((r, i) => {
    const at = `Reel ${i + 1}`;
    if (!r || typeof r !== 'object' || Array.isArray(r)) return say(`${at} is not a reel.`);
    for (const k of Object.keys(r)) if (!Object.hasOwn(REEL, k)) say(`${at}: unknown field "${k}".`);
    for (const [k, t] of Object.entries(REEL)) {
      const v = r[k];
      if (v === undefined) { say(`${at}: "${k}" is missing.`); continue; }
      if (Array.isArray(t)) { if (!t.includes(v)) say(`${at}: "${k}" must be one of ${t.join(', ')}.`); }
      else if (typeof t === 'number') { const p = textProblem(v, t); if (p) say(`${at}: "${k}" ${p}.`); }
      else if (t === 'bool') { if (typeof v !== 'boolean') say(`${at}: "${k}" must be true or false.`); }
      else if (t === 'beats') {
        if (!Array.isArray(v) || v.length > 6) { say(`${at}: "beats" is a list of up to 6 lines.`); continue; }
        v.forEach((b) => { const p = textProblem(b, 100); if (p) say(`${at}: a beat ${p}.`); });
      } else if (!(v === null && t.endsWith('?'))) {
        if (!Number.isFinite(v) || v < 0 || v > 5e9 || (t.startsWith('int') && !Number.isInteger(v))) say(`${at}: "${k}" must be a ${t.startsWith('int') ? 'whole ' : ''}number${t.endsWith('?') ? ' or null' : ''}.`);
      }
    }
    if (r.n !== i + 1) say(`${at}: "n" must be ${i + 1}.`);
    if (r.finished === true && Array.isArray(r.beats) && r.beats.length < 2) say(`${at}: a finished reel needs at least 2 beats.`);
    if (typeof r.likes === 'number') {
      const key = `${String(r.topic).toLowerCase()}|${r.likes}`;
      if (seen.has(key)) say(`${at} is in the list twice.`);
      seen.add(key);
    }
  });
  if (rec && Number.isFinite(rec.seconds)) {
    const watched = s.reels.reduce((t, r) => t + (Number(r?.seconds_watched) || 0), 0);
    if (watched > rec.seconds * 1.15 + 30) say(`The reels add up to ${Math.round(watched)} s, but only ${rec.seconds} s were recorded.`);
    if (rec.frames < s.reels.length) say('There are fewer recorded pictures than reels.');
    if (rec.frames > rec.seconds / 0.4 || rec.frames < rec.seconds / 12) say('The number of pictures doesn\'t fit the recorded time.');
  }
  // Things a real feed never does.
  const share = (f) => s.reels.filter((r) => r && f(r)).length / (s.reels.length || 1);
  const common = (k) => Math.max(0, ...Object.values(Object.groupBy(s.reels.filter((r) => Number.isFinite(r?.[k])), (r) => r[k])).map((g) => g.length)) / (s.reels.length || 1);
  if (share((r) => r.likes === null) > 0.4) say('Likes are missing for over 40% of the reels, so they can\'t be ranked.');
  if (common('likes') > 0.1) say('Too many reels have exactly the same likes.');
  if (common('seconds_watched') > 0.6) say('Too many reels were watched for exactly the same time.');
  if (share((r) => (r.views !== null && r.likes > r.views) || r.likes > 1e8 || r.comments > 2e7) > 0) say('A reel has counts that can\'t be right, such as more likes than views.');
  if (!Array.isArray(s.lessons) || s.lessons.length > 5) say('"lessons" is a list of up to 5.');
  else s.lessons.forEach((l, i) => {
    const p = textProblem(l?.text, 220);
    if (p) say(`Lesson ${i + 1} ${p}.`);
    else if (words(l.text) < 5) say(`Lesson ${i + 1} is too short to use.`);
    if (!Array.isArray(l?.reels) || new Set(l.reels).size < 3 || l.reels.some((n) => !Number.isInteger(n) || n < 1 || n > s.reels.length)) say(`Lesson ${i + 1} must point to at least 3 different reels in this study.`);
    if (l && Object.keys(l).some((k) => !['text', 'reels'].includes(k))) say(`Lesson ${i + 1} has an unknown field.`);
  });
  return bad;
}

// Half or more of the reels already sent in another study means a repeat.
export function overlap(a, b) {
  const key = (r) => (r.likes === null ? null : `${r.topic.toLowerCase()}|${r.likes}`);
  const have = new Set(b.reels.map(key).filter(Boolean));
  const mine = a.reels.map(key).filter(Boolean);
  return mine.length ? mine.filter((k) => have.has(k)).length / mine.length : 0;
}
