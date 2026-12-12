// Fishing in the town pond. Tobin's rod lets you cast; the catch is automatic.
// Fish (not junk) count towards the Fisher's milestones: a stool that keeps you
// casting, better bait, room on a trophy wall, a hat and the pond's legend.
import { D } from './data.js';
import { makeUnique } from './gear.js';

const F = () => D.fishing;
export const fishOf = s => (s.fish ||= { total: 0, junk: 0, counts: {}, best: {}, wall: [], got: [] });
export const hasRod = s => !!s.upgrades?.includes('rod');
export const reached = (s, id) => fishOf(s).got.includes(id);
export const wallSlots = s => Math.max(0, ...F().milestones.filter(m => m.slots && reached(s, m.id)).map(m => m.slots));
export const nextMilestone = s => F().milestones.find(m => !reached(s, m.id));
export const autoCast = s => reached(s, 'stool');
export const catchable = s => Object.entries(F().catches).filter(([, c]) => !c.after || reached(s, c.after));

// How long until the next bite, in milliseconds.
export function waitFor(s, rnd = Math.random) {
  const [a, b] = reached(s, 'bait') ? F().baitWait : F().wait;
  return Math.round((a + rnd() * (b - a)) * 1000);
}

// One catch: what it is, how heavy, what it sold for, and any milestone it reached.
export function catchOne(s, ilvl = 1, rnd = Math.random) {
  const f = fishOf(s), junk = rnd() < (reached(s, 'bait') ? F().baitJunk : F().junk);
  const pool = catchable(s).filter(([, c]) => (c.kind === 'junk') === junk);
  let roll = rnd() * pool.reduce((n, [, c]) => n + c.chance, 0), id = pool[pool.length - 1][0];
  for (const [k, c] of pool) { roll -= c.chance; if (roll <= 0) { id = k; break; } }
  const c = F().catches[id], out = { id, c };
  f.counts[id] = (f.counts[id] || 0) + 1;
  if (c.kind === 'junk') {
    f.junk++;
    for (const [k, n] of Object.entries(c.supply || {})) (s.supplies ||= {})[k] = (s.supplies[k] || 0) + n;
    return out;
  }
  out.lb = Math.round((c.lb[0] + rnd() * (c.lb[1] - c.lb[0])) * 10) / 10;
  out.gold = Math.round(c.gold + c.perLb * out.lb);
  s.gold += out.gold;
  out.best = out.lb > (f.best[id] || 0);
  if (out.best) f.best[id] = out.lb;
  f.total++;
  const m = nextMilestone(s);
  if (m && f.total >= m.fish) {
    f.got.push(m.id); out.milestone = m;
    if (m.unique) { out.item = makeUnique(m.unique, ilvl); s.stash.push(out.item); }
  }
  return out;
}

// Mount a fish's best catch on the cottage wall, or take it down.
export function mount(s, id) {
  const f = fishOf(s);
  if (!f.best[id] || f.wall.includes(id) || f.wall.length >= wallSlots(s)) return false;
  f.wall.push(id); return true;
}
export function unmount(s, id) { const f = fishOf(s); f.wall = f.wall.filter(x => x !== id); }
