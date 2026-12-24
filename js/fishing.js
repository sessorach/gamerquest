// Fishing in the town pond. Tobin's rod lets you cast; the catch is automatic.
// Fish go into your supplies as Fish, for the tavern. Rare fish go into your
// creel at home, to sell or to mount on the trophy wall for a small bonus.
// Fish and rare fish (not junk) count towards the Fisher's milestones: a stool
// that keeps you casting, better bait, the wall, a hat and the pond's legend.
// Saves keep s.fish: { total, junk, counts, best, got, creel: [{ id, lb, uid }], wall: [same] }.
import { D, an } from './data.js';
import { makeUnique } from './gear.js';
import { tokenBonus } from './mayor.js';

const F = () => D.fishing;
export function fishOf(s) {
  const f = (s.fish ||= { total: 0, junk: 0, counts: {}, best: {}, wall: [], got: [] });
  f.creel ||= [];
  f.wall = (f.wall || []).filter(x => typeof x === 'object'); // the first version hung common fish by name
  // One of each kind on the wall. Any copies go back in the creel, to sell.
  const spare = f.wall.filter((x, i) => f.wall.findIndex(y => y.id === x.id) < i);
  if (spare.length) { f.wall = f.wall.filter(x => !spare.includes(x)); (f.creel ||= []).push(...spare); }
  return f;
}
let uids = 0;
export const hasRod = s => !!s.upgrades?.includes('rod');
export const reached = (s, id) => fishOf(s).got.includes(id);
export const wallSlots = s => { const n = Math.max(0, ...F().milestones.filter(m => m.slots && reached(s, m.id)).map(m => m.slots)); return n ? n + (fishOf(s).plaques || 0) : 0; };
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
  const f = fishOf(s), lucky = f.luck > 0;
  if (lucky) f.luck--;
  const jc0 = spot ? F().spots[spot].junk : reached(s, 'bait') ? F().baitJunk : F().junk;
  const junk = rnd() < Math.max(0.05, jc0 + mods.junk + (bait.junk || 0));
  const w = c => c.chance * (c.kind === 'rare' ? mods.rare * (bait.rare || 1) * (st.rare || 1) * (lucky ? 2 : 1) : 1);
  const pool = catchable(s, spot).filter(([, c]) => (c.kind === 'junk') === junk); // fish and rare fish share a pool
  let r = rnd() * pool.reduce((n, [, c]) => n + w(c), 0), id = pool[pool.length - 1][0];
  for (const [k, c] of pool) { r -= w(c); if (r <= 0) { id = k; break; } }
  const c = F().catches[id], k = mods.lb * (bait.lb || 1) * (st.lb || 1);
  const out = { id, c, spot, bait: baitId, strike, lb: c.lb ? Math.round((c.lb[0] + rnd() * (c.lb[1] - c.lb[0])) * k * 10) / 10 : 0 };
  if (c.kind === 'fish' && rnd() < mods.double) out.double = true;
  return out;
}

// Put a catch in your save: junk's supply, Fish, a rare fish in the creel, your
// best, and the Fisher's next milestone if this reaches it.
export function record(s, out, ilvl = 1) {
  const f = fishOf(s), { id, c } = out;
  f.counts[id] = (f.counts[id] || 0) + 1;
  challengeTick(s, out);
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
  if (k < 0 || f.wall.length >= wallSlots(s) || f.wall.some(x => x.id === f.creel[k].id)) return false;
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

// The Fisher's challenge: one at a time, a new one every few trips home if you
// leave it, or straight away once you hand one in. Finished ones pay Fisher's
// Tokens (plus a little gold and Fish), and he sells odds and ends for tokens.
// Saved as s.fish.challenge: { type, need, have, until, tokens, gold, fish, done, ...what it's about }.
const CH = () => F().challenge;
const SPOT_DUNGEON = { grove: 'grove', sewer: 'underways', fen: 'fen' };
const between = ([a, b], rnd) => a + Math.floor(rnd() * (b - a + 1));
function newChallenge(s, rnd = Math.random) {
  const pond = catchable(s, null).filter(([, c]) => c.kind === 'fish' && c.chance >= 2);
  const spots = Object.entries(SPOT_DUNGEON).filter(([, d]) => s.clears?.[d] > 0).map(([k]) => k);
  const ok = t => t.type === 'spot' ? spots.length : t.type === 'bait' ? s.upgrades?.includes('tavern') : true;
  const types = CH().types.filter(ok), last = fishOf(s).challenge?.type;
  const pool = types.length > 1 ? types.filter(t => t.type !== last) : types;
  let r = rnd() * pool.reduce((n, t) => n + t.weight, 0), t = pool[0];
  for (const x of pool) { r -= x.weight; if (r <= 0) { t = x; break; } }
  const c = { type: t.type, need: t.n ? between(t.n, rnd) : 1, have: 0, tokens: t.tokens, gold: t.gold, fish: t.fish, until: (s.trips || 0) + CH().every };
  if (t.type === 'count' || t.type === 'heavy') c.fish_id = pond[Math.floor(rnd() * pond.length)][0];
  if (t.type === 'heavy') { const [a, b] = F().catches[c.fish_id].lb; c.over = Math.round((a + (b - a) * t.over) * 10) / 10; }
  if (t.type === 'spot') c.spot = spots[Math.floor(rnd() * spots.length)];
  return c;
}
export function challenge(s, rnd = Math.random) {
  const f = fishOf(s), c = f.challenge;
  if (!c || (!c.done && (s.trips || 0) >= c.until)) f.challenge = newChallenge(s, rnd);
  return f.challenge;
}
export const challengeLeft = s => Math.max(0, (fishOf(s).challenge?.until || 0) - (s.trips || 0));
const dungeonName = spot => D.dungeons[SPOT_DUNGEON[spot]]?.name || spot;
export function challengeText(c) {
  const fish = c.fish_id && F().catches[c.fish_id].name, n = c.need;
  return {
    count: `Catch ${n} ${fish} in the town pond.`,
    heavy: `Land ${an(fish)} over ${c.over} lb in the town pond.`,
    rare: 'Catch any rare fish, anywhere.',
    junk: `Pull up ${n} pieces of junk. "Somebody's got to clean the pond."`,
    spot: `Catch ${n} things at a fishing spot in ${dungeonName(c.spot)}.`,
    bait: `Catch ${n} fish on dungeon bait.`,
    strike: `Strike ${n} fish in the town pond: walk into the float when it dips.`,
  }[c.type];
}
// Does this catch count towards the challenge? Called from record().
function challengeTick(s, out) {
  const c = fishOf(s).challenge;
  if (!c || c.done) return;
  const k = out.c.kind, pond = !out.spot, fishy = k !== 'junk';
  const hit = {
    count: pond && out.id === c.fish_id,
    heavy: pond && out.id === c.fish_id && out.lb >= c.over,
    rare: k === 'rare',
    junk: k === 'junk',
    spot: out.spot === c.spot,
    bait: fishy && out.bait && out.bait !== 'worms',
    strike: pond && fishy && out.strike,
  }[c.type];
  if (!hit) return;
  c.have = Math.min(c.need, c.have + (out.double && c.type !== 'heavy' ? 2 : 1));
  if (c.have >= c.need) { c.done = true; out.challenge = c; }
}
export function claimChallenge(s, rnd = Math.random) {
  const f = fishOf(s), c = f.challenge;
  if (!c?.done) return null;
  f.tokens = (f.tokens || 0) + c.tokens + tokenBonus(s); s.gold += c.gold;
  if (c.fish) (s.supplies ||= {}).fish = (s.supplies.fish || 0) + c.fish;
  f.challenges = (f.challenges || 0) + 1;
  f.challenge = newChallenge(s, rnd);
  return c;
}
// The Fisher's token shop.
export function whyNotToken(s, id) {
  const it = F().tokenShop[id], f = fishOf(s);
  if (!it) return 'Not for sale.';
  if (it.needs && !reached(s, it.needs)) return 'You need the trophy wall first.';
  if (it.once && f.bought?.includes(id)) return 'He only had the one.';
  if (it.max && (f.plaques || 0) >= it.max) return "He's out of plaques.";
  if ((f.tokens || 0) < it.cost) return `You need ${it.cost} tokens.`;
  return null;
}
export function buyToken(s, id, ilvl = 1, rnd = Math.random) {
  if (whyNotToken(s, id)) return null;
  const it = F().tokenShop[id], f = fishOf(s), out = { id };
  f.tokens -= it.cost;
  for (const [k, n] of Object.entries(it.give || {})) (s.supplies ||= {})[k] = (s.supplies[k] || 0) + n;
  if (it.bait) {
    const ings = Object.values(F().baits || {}).map(b => b.supply).filter(Boolean);
    out.supply = ings[Math.floor(rnd() * ings.length)];
    (s.supplies ||= {})[out.supply] = (s.supplies[out.supply] || 0) + it.bait;
  }
  if (it.luck) f.luck = (f.luck || 0) + it.luck;
  if (it.plaque) f.plaques = (f.plaques || 0) + it.plaque;
  if (it.unique) { out.item = makeUnique(it.unique, ilvl); s.stash.push(out.item); }
  if (it.once) (f.bought ||= []).push(id);
  return out;
}
