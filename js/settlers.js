// Settlers: once you're mayor, newcomers ask to move to Millbrook. Each comes
// with a dossier: a trade, what they'd bring, a quirk and two claims, and the
// second claim is sometimes a lie. Ask Widow Fenwick and she'll tell you if it
// checks out. Let them in or turn them away; residents give a small run bonus
// (a liar gives a small minus instead, and is found out after a few trips).
// Like town business, applications wait for you and nothing expires.
// Saves keep s.settlers: { queue: [{ id, lie, checked, since }], residents: [{ id, lie, since, found }], gone: { id: trip }, next }.
import { D, an } from './data.js';
import { opinion } from './mayor.js';

const T = () => D.settlers;
export const applicant = id => T().applicants.find(a => a.id === id);
export const settlersOpen = s => !!s?.mayor;
const st = s => (s.settlers ||= { queue: [], residents: [], gone: {} });
export const queueOf = s => (s.settlers?.queue || []).filter(q => applicant(q.id));
export const residentsOf = s => (s.settlers?.residents || []).filter(r => applicant(r.id));
const REAPPLY = 6; // trips before someone turned away or sent off can apply again

export function settlersTrip(s, rnd = Math.random) {
  if (!settlersOpen(s)) return [];
  const S = st(s), t = s.trips || 0, lines = [];
  S.next ??= t;
  for (const r of residentsOf(s)) if (r.lie && !r.found && t - r.since >= T().foundOut) {
    r.found = true; const a = applicant(r.id);
    lines.push(`Word's got round that ${a.name} made it up: "${a.lie}" It's on their record at the town hall.`);
  }
  if (t >= S.next && queueOf(s).length < T().queueMax) {
    const taken = new Set([...queueOf(s), ...residentsOf(s)].map(x => x.id));
    const pool = T().applicants.filter(a => !taken.has(a.id) && !(S.gone[a.id] != null && t - S.gone[a.id] < REAPPLY));
    if (pool.length) {
      const a = pool[Math.floor(rnd() * pool.length)];
      S.queue.push({ id: a.id, lie: rnd() < T().lieChance, checked: null, since: t });
      lines.push(`${a.name}, ${an(a.trade)}, has asked to move to Millbrook. The dossier's at the town hall.`);
    }
    S.next = t + T().every;
  }
  return lines;
}

// The second claim, as written on the form.
export const claimsOf = q => { const a = applicant(q.id); return [a.claims[0], q.lie ? a.lie : a.claims[1]]; };
export const canAsk = s => opinion(s, 'fenwick') > D.mayor.sour;
// Widow Fenwick looks over the dossier: true if it checks out.
export function askAround(s, i) {
  const q = queueOf(s)[i];
  if (!q || q.checked != null || !canAsk(s)) return null;
  q.checked = !q.lie;
  return q.checked;
}
export const roomFor = s => residentsOf(s).length < T().homes;
export function admit(s, i) {
  const q = queueOf(s)[i];
  if (!q || !roomFor(s)) return null;
  const S = st(s); S.queue.splice(S.queue.indexOf(q), 1);
  S.residents.push({ id: q.id, lie: q.lie, since: s.trips || 0, found: false });
  return applicant(q.id);
}
export function turnAway(s, i) {
  const q = queueOf(s)[i];
  if (!q) return null;
  const S = st(s); S.queue.splice(S.queue.indexOf(q), 1); S.gone[q.id] = s.trips || 0;
  return applicant(q.id);
}
export function askToLeave(s, id) {
  const S = st(s), r = S.residents.find(x => x.id === id);
  if (!r) return null;
  S.residents.splice(S.residents.indexOf(r), 1); S.gone[id] = s.trips || 0;
  return applicant(id);
}
// What residents add to your runs.
export function settlerEffects(s) {
  const e = {};
  for (const r of residentsOf(s)) { const a = applicant(r.id); for (const [k, v] of Object.entries(r.lie ? a.trouble : a.run)) e[k] = (e[k] || 0) + v; }
  return e;
}
