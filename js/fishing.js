// Fishing in the town pond. Tobin's rod lets you cast; the catch is automatic.
// Fish go into your supplies as Fish, for the tavern. Rare fish go into your
// creel at home, to sell or to mount on the trophy wall for a small bonus.
// Fish and rare fish (not junk) count towards the Fisher's milestones: a stool
// that keeps you casting, better bait, the wall, a hat and the pond's legend.
// Saves keep s.fish: { total, junk, counts, best, got, creel: [{ id, lb, uid }], wall: [same] }.
import { D } from './data.js';
import { makeUnique } from './gear.js';

const F = () => D.fishing;
export function fishOf(s) {
  const f = (s.fish ||= { total: 0, junk: 0, counts: {}, best: {}, wall: [], got: [] });
  f.creel ||= [];
  f.wall = (f.wall || []).filter(x => typeof x === 'object'); // the first version hung common fish by name
  return f;
}
let uids = 0;
export const hasRod = s => !!s.upgrades?.includes('rod');
export const reached = (s, id) => fishOf(s).got.includes(id);
export const wallSlots = s => Math.max(0, ...F().milestones.filter(m => m.slots && reached(s, m.id)).map(m => m.slots));
export const nextMilestone = s => F().milestones.find(m => !reached(s, m.id));
export const autoCast = s => reached(s, 'stool');
export const catchable = (s, spot = null) => Object.entries(F().catches).filter(([, c]) => (!c.after || reached(s, c.after)) && (c.spot || null) === spot);

// Your rod: what Tobin's upgrades add up to.
export function rodMods(s) {
  const m = { wait: 1, junk: 0, rare: 1, lb: 1, double: 0, casts: 0 };
  for (const [id, u] of Object.entries(F().rodUpgrades || {})) {
    if (!s.upgrades?.includes(id)) continue;
    if (u.wait) m.wait *= u.wait; if (u.rare) m.rare *= u.rare; if (u.lb) m.lb *= u.lb;
    m.junk += u.junk || 0; m.double += u.double || 0; m.casts += u.casts || 0;
  }
  return m;
}
// The bait you've picked, if you've got any left (worms otherwise).
export function baitOf(s) {
  const id = fishOf(s).bait || 'worms', b = F().baits?.[id];
  return b && (!b.supply || (s.supplies?.[b.supply] || 0) > 0) ? [id, b] : ['worms', F().baits?.worms || {}];
}
export function setBait(s, id) { if (F().baits?.[id]) fishOf(s).bait = id; }

// How long until the next bite, in milliseconds.
export function waitFor(s, rnd = Math.random) {
  const [a, b] = reached(s, 'bait') ? F().baitWait : F().wait;
  return Math.round((a + rnd() * (b - a)) * 1000 * rodMods(s).wait * (baitOf(s)[1].wait || 1));
}

// What bites: junk or not, then one of the pool by its chance, and how heavy.
// spot: a dungeon spot's key (grove, sewer, fen), or null for the town pond.
// Your rod, your bait (one used per cast) and a strike all change the odds.
export function roll(s, spot = null, rnd = Math.random, strike = false) {
  const mods = rodMods(s), [baitId, bait] = baitOf(s), st = strike ? F().strike : {};
  if (bait.supply) s.supplies[bait.supply]--;
  const jc0 = spot ? F().spots[spot].junk : reached(s, 'bait') ? F().baitJunk : F().junk;
  const junk = rnd() < Math.max(0.05, jc0 + mods.junk + (bait.junk || 0));
  const w = c => c.chance * (c.kind === 'rare' ? mods.rare * (bait.rare || 1) * (st.rare || 1) : 1);
  const pool = catchable(s, spot).filter(([, c]) => (c.kind === 'junk') === junk); // fish and rare fish share a pool
  let r = rnd() * pool.reduce((n, [, c]) => n + w(c), 0), id = pool[pool.length - 1][0];
  for (const [k, c] of pool) { r -= w(c); if (r <= 0) { id = k; break; } }
  const c = F().catches[id], k = mods.lb * (bait.lb || 1) * (st.lb || 1);
  const out = { id, c, bait: baitId, strike, lb: c.lb ? Math.round((c.lb[0] + rnd() * (c.lb[1] - c.lb[0])) * k * 10) / 10 : 0 };
  if (c.kind === 'fish' && rnd() < mods.double) out.double = true;
  return out;
}

// Put a catch in your save: junk's supply, Fish, a rare fish in the creel, your
// best, and the Fisher's next milestone if this reaches it.
export function record(s, out, ilvl = 1) {
  const f = fishOf(s), { id, c } = out;
  f.counts[id] = (f.counts[id] || 0) + 1;
  if (c.kind === 'junk') {
    f.junk++;
    for (const [k, n] of Object.entries(c.supply || {})) (s.supplies ||= {})[k] = (s.supplies[k] || 0) + n;
    return out;
  }
  if (c.kind === 'rare') f.creel.push({ id, lb: out.lb, uid: `${Date.now().toString(36)}-${uids++}` });
  else { out.fish = Math.max(1, Math.round(out.lb / 3)) * (out.double ? 2 : 1); (s.supplies ||= {}).fish = (s.supplies.fish || 0) + out.fish; }
  out.best = out.lb > (f.best[id] || 0);
  if (out.best) f.best[id] = out.lb;
  f.total += out.double ? 2 : 1;
  if (out.double) f.counts[id]++;
  const m = nextMilestone(s);
  if (m && f.total >= m.fish) {
    f.got.push(m.id); out.milestone = m;
    if (m.unique) { out.item = makeUnique(m.unique, ilvl); s.stash.push(out.item); }
  }
  return out;
}

// One catch at the town pond.
export const catchOne = (s, ilvl = 1, rnd = Math.random, strike = false) => record(s, roll(s, null, rnd, strike), ilvl);

// Rare fish in your creel: hang one on the wall (from the creel), take it down
// (back to the creel), or sell it to the Fisher.
export function mount(s, uid) {
  const f = fishOf(s), k = f.creel.findIndex(x => x.uid === uid);
  if (k < 0 || f.wall.length >= wallSlots(s)) return false;
  f.wall.push(...f.creel.splice(k, 1)); return true;
}
export function unmount(s, uid) {
  const f = fishOf(s), k = f.wall.findIndex(x => x.uid === uid);
  if (k >= 0) f.creel.push(...f.wall.splice(k, 1));
}
export function sellRare(s, uid) {
  const f = fishOf(s), k = f.creel.findIndex(x => x.uid === uid);
  if (k < 0) return 0;
  const [x] = f.creel.splice(k, 1), gold = F().catches[x.id].sell;
  s.gold += gold; return gold;
}
