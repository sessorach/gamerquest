// The farm factory. No DOM here.
// Everything in the fields runs on the town clock, one dungeon floor at a time, so
// buildings work on a shared schedule. Every building that handles goods has an input
// (b.in, for workshops) and an output (b.out). Each floor, anything that makes goods
// puts its output into the building it faces, if that building takes them:
//
//   plots -> Thresher -> Mill -> Bakery -> Shipping Bin    (each facing the next)
//
// Workshops take what they need into their input; a Handcart loads the ones touching it from
// your supplies, down to a level you set; a Storage Crate holds goods; a
// Storehouse sends them straight to your supplies; a Shipping Bin sells them. A Hopper
// takes from the building behind it, holds a few, and puts them into the one in front,
// so it can pull from a crate or a crab pot, or bridge a gap. It only picks up what the
// one in front has room for, so one hopper can feed a workshop that needs two things. A workshop that needs two
// or three things is where chains meet. You can always walk in and do it by hand.
import { D } from './data.js';
import { defOf, workOf, supplyName, DIRS, dirOf } from './buildings.js';

const F = () => D.farm;
const built = s => s.buildings || [];
const total = o => Object.values(o || {}).reduce((a, n) => a + n, 0);
const isPotion = k => !!D.items.consumables[k];
export const itemName = (k, n = 2) => isPotion(k) ? `${D.items.consumables[k].name}${n === 1 ? '' : 's'}` : supplyName(k, n);
export const listText = o => Object.entries(o).filter(([, n]) => n > 0).map(([k, n]) => `${n} ${itemName(k, n)}`).join(', ');
const OUT_CAP = () => F().factory?.outCap ?? 12;
const BATCHES = () => F().factory?.inBatches ?? 3;
const near = (a, b) => a !== b && Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) === 1;
const neighbours = (s, b) => built(s).filter(o => near(o, b));
const at = (s, x, y) => built(s).find(o => o.x === x && o.y === y);
const reach = b => defOf(b.id).reach || 1;
export const front = (s, b) => { const [dx, dy] = DIRS[dirOf(b)], r = reach(b); return at(s, b.x + dx * r, b.y + dy * r); };
export const behind = (s, b) => { const [dx, dy] = DIRS[dirOf(b)], r = reach(b); return at(s, b.x - dx * r, b.y - dy * r); };
// Movers can be set to carry one kind of thing only (b.only).
const carries = (b, k) => !b.only || b.only === k;

// ---- what a building can take or give ----

// How many of k this building would take right now.
export function room(s, b, k) {
  const d = defOf(b.id);
  if (d.converts) { const need = d.converts.in[k]; return need ? Math.max(0, need * BATCHES() - (b.in?.[k] || 0)) : 0; }
  if (d.crate) return Math.max(0, d.crate - total(b.out));
  if (d.hopper) return Math.max(0, d.hopper - total(b.out));
  if (d.belt) return Math.max(0, d.belt - total(b.out));
  if (d.bin) return shipPrice(k) > 0 ? Infinity : 0;
  if (d.store) return Infinity;
  return 0;
}
// Goods into your own supplies, or potions onto the shelf.
export function toSupplies(s, k, n) { if (isPotion(k)) s.potions[k] = (s.potions[k] || 0) + n; else (s.supplies ||= {})[k] = (s.supplies[k] || 0) + n; }
function put(b, store, k, n) { const o = (b[store] ||= {}); o[k] = (o[k] || 0) + n; }
function takeOut(b, k, n) { b.out[k] -= n; if (b.out[k] <= 0) delete b.out[k]; }
export const shipPrice = k => F().ship?.[k] || 0;
// What can take goods: workshops that use them, crates, and the bin (which sells them).
export const takes = b => { const d = b && defOf(b.id); return !!d && !!(d.converts || d.crate || d.bin || d.store || d.hopper || d.belt); };
const PUSH = d => d.thresher || d.hopper || d.belt || d.push || F().factory?.push || 6;
// Buildings that make goods can be told to hold on to them (b.hold): nothing leaves.
export const canHold = id => { const d = defOf(id); return !!(d.makes || d.converts || d.thresher); };
// Put up to cap of src's output into the building it faces. stored counts what went
// to your supplies through a Storehouse, for the run summary.
function pushFrom(s, src, cap, stored) {
  let moved = 0;
  if (src.hold) return 0;
  const t = front(s, src);
  if (!t || !takes(t)) return 0;
  const td = defOf(t.id);
  for (const [k, n] of Object.entries(src.out || {})) {
    if (moved >= cap) break;
    if (!carries(src, k)) continue;
    const m = Math.min(n, room(s, t, k), cap - moved);
    if (m <= 0) continue;
    takeOut(src, k, m); moved += m;
    if (td.converts) put(t, 'in', k, m);
    else if (td.store) { toSupplies(s, k, m); if (stored) stored[k] = (stored[k] || 0) + m; }
    else put(t, 'out', k, m);
  }
  return moved;
}

// A Chute Fork: one thing at a time, out to its left, then its right, then its left again.
export const sides = (s, b) => [3, 1].map(t => { const [dx, dy] = DIRS[(dirOf(b) + t) % 4]; return at(s, b.x + dx, b.y + dy); });
function splitFrom(s, src, cap, stored) {
  if (src.hold) return 0;
  const outs = sides(s, src); let moved = 0, misses = 0;
  while (moved < cap && total(src.out) && misses < 2) {
    const t = outs[src.flip ? 1 : 0]; src.flip = !src.flip;
    const k = t && takes(t) && Object.keys(src.out).find(k => room(s, t, k) > 0);
    if (!k) { misses++; continue; }
    misses = 0; takeOut(src, k, 1); moved++;
    const td = defOf(t.id);
    if (td.converts) put(t, 'in', k, 1);
    else if (td.store) { toSupplies(s, k, 1); if (stored) stored[k] = (stored[k] || 0) + 1; }
    else put(t, 'out', k, 1);
  }
  return moved;
}

// ---- the Handcart ----

// Tobin's next road, and what it costs: the first dungeon you haven't cleared that still needs one.
export function nextRoad(s) {
  const d = Object.entries(D.dungeons).find(([id, d]) => d.way && !(s.clears?.[id] > 0) && !s.upgrades?.includes(d.way))?.[1];
  return d ? D.town.carpenter.upgrades[d.way] : null;
}
// How much of k a Handcart leaves in your supplies: your own number (b.keep[k]), Infinity for 'none' (it never
// takes any), or by default what the next road costs, and at least 50 of anything that drops in a dungeon.
// Goods the farm makes are there to be used: nobody keeps 50 Ingots lying around.
export const autoKeep = (s, k) => Math.max(D.buildings.supplies[k]?.dungeon ? F().factory?.keep ?? 50 : 0, nextRoad(s)?.cost[k] || 0);
// A workshop making something that same road wants, and that you're still short of, can have all it needs (o):
// holding back 400 Relics from the Restorer only keeps you from the 40 restored ones you also have to bring.
// It counts all the way down: if the road wants Fittings, a Smelter making the Ingots for them is part of it too.
// Back from that comes 'use', everything the road still takes: a Toolworks can't have the Ingots its Fittings need.
function roadUse(s) {
  const r = nextRoad(s), need = {}, use = {}; if (!r) return { need, use };
  const short = (k, n) => Math.max(0, n - have(s, k)), shops = (s.buildings || []).map(b => defOf(b.id).converts).filter(Boolean);
  const want = (k, n, deep) => { if (n <= (need[k] || 0)) return; need[k] = n;
    const c = deep < 5 && shops.find(c => c.out[k]); if (c) for (const [j, m] of Object.entries(c.in)) { const all = (r.cost[j] || 0) + Math.ceil(n / c.out[k]) * m; use[j] = Math.max(use[j] || 0, all); want(j, short(j, all), deep + 1); } };
  for (const [k, n] of Object.entries(r.cost)) if (k !== 'gold') want(k, short(k, n), 0);
  return { need, use };
}
export function roadPart(s, o) {
  if (!defOf(o?.id)?.converts) return false;
  const { need } = roadUse(s);
  return Object.keys(defOf(o.id).converts.out).some(k => (need[k] || 0) > (o.out?.[k] || 0));
}
export const keepOf = (s, b, k, o = null) => { const v = b.keep?.[k]; return v == null ? (roadPart(s, o) ? 0 : Math.max(autoKeep(s, k), o && roadUse(s).use[k] || 0)) : v === 'none' ? Infinity : v; };
export function setKeep(b, k, v) { if (v === 'auto') { if (b.keep) delete b.keep[k]; } else (b.keep ||= {})[k] = v === 'none' ? v : +v; }
// The workshops a cart can load, and everything they use.
// A workshop that's waiting only because its Handcart is leaving you what it needs: what for. Otherwise null.
export function heldBack(s, o) {
  const cart = (s.buildings || []).find(b => defOf(b.id).cart && cartShops(s, b).includes(o)), need = Object.entries(workshopState(s, o).need); if (!cart || !need.length) return null;
  if (!need.every(([k, n]) => have(s, k) >= n)) return null;
  const ks = need.filter(([k, n]) => have(s, k) - keepOf(s, cart, k, o) < n).map(([k]) => k); if (!ks.length) return null;
  const r = nextRoad(s), names = ks => ks.map(k => itemName(k, 2)).join(' and '), road = ks.filter(k => cart.keep?.[k] == null && (r?.cost[k] > 0 || roadUse(s).use[k] > 0));
  return road.length ? `saving ${names(road)} for the ${r.name}` : `leaving you your ${names(ks)}`;
}
export const cartShops = (s, b) => neighbours(s, b).filter(o => defOf(o.id).converts);
export const cartGoods = (s, b) => [...new Set(cartShops(s, b).flatMap(o => Object.keys(defOf(o.id).converts.in)))];
const have = (s, k) => (isPotion(k) ? s.potions?.[k] : s.supplies?.[k]) || 0;
// One floor: whichever workshop is lowest gets a batch's worth at a time, until the cart's done for the floor.
function cartFloor(s, b, cap, loaded) {
  let left = cap;
  const low = o => Math.min(...Object.entries(defOf(o.id).converts.in).map(([k, n]) => (o.in?.[k] || 0) / n));
  for (const shops = cartShops(s, b); left > 0 && shops.length;) {
    const o = shops.sort((x, y) => low(x) - low(y))[0], c = defOf(o.id).converts.in; let moved = 0;
    for (const k of Object.keys(c).sort((x, y) => (o.in?.[x] || 0) / c[x] - (o.in?.[y] || 0) / c[y])) {
      const m = Math.min(c[k], room(s, o, k), left, Math.max(0, have(s, k) - keepOf(s, b, k, o)));
      if (m > 0) { toSupplies(s, k, -m); put(o, 'in', k, m); left -= m; moved += m; if (loaded) loaded[k] = (loaded[k] || 0) + m; }
    }
    if (!moved) shops.shift(); // full, or nothing to spare for it
  }
}

// ---- one floor passes ----

// Returns { shipped gold, made: {k: n} } so the caller can sum the floors for the run summary.
export function factoryFloor(s) {
  const made = {}, used = {}, loaded = {}; let gold = 0;
  const list = built(s);
  for (const b of list) { const d = defOf(b.id); if (d.cart) cartFloor(s, b, d.cart, loaded); }
  // Makers (gardens, coops...) fill their own store.
  for (const b of list) {
    const d = defOf(b.id);
    if (!d.makes) continue;
    if (total(b.out) >= OUT_CAP()) { b.prog = Math.min(b.prog || 0, 1); continue; }
    b.prog = (b.prog || 0) + workOf(s, b) / d.makes.every;
    while (b.prog >= 1 && total(b.out) < OUT_CAP()) { b.prog -= 1; put(b, 'out', d.makes.item, 1); made[d.makes.item] = (made[d.makes.item] || 0) + 1; }
  }
  // Threshers pick ripe crops next to them (and replant, if you can pay for the seed),
  // then hand what they picked to whatever's next to them.
  for (const t of list.filter(b => defOf(b.id).thresher)) {
    const d = defOf(t.id);
    const out = front(s, t);
    for (const p of neighbours(s, t)) {
      if (p === out || !defOf(p.id).plot || !p.crop || p.crop.grown < F().crops[p.crop.id].ticks) continue;
      const c = F().crops[p.crop.id], gives = Object.entries(c.gives);
      if (gives.some(([k]) => k === 'gold')) continue; // the miller pays you for Golden Wheat in person
      if (total(t.out) + gives.reduce((a, [, n]) => a + n, 0) > OUT_CAP() * 2) continue;
      for (const [k, n] of gives) { put(t, 'out', k, n); made[k] = (made[k] || 0) + n; }
      const id = p.crop.id; p.crop = null; (s.farm ||= {}).harvests = (s.farm.harvests || 0) + 1;
      if (d.replant && Object.entries(c.seed).every(([k, n]) => (k === 'gold' ? s.gold : s.supplies?.[k] || 0) >= n)) {
        for (const [k, n] of Object.entries(c.seed)) { if (k === 'gold') s.gold -= n; else s.supplies[k] -= n; }
        p.crop = { id, grown: 0 };
      }
    }
  }
  // Workshops work through what's in their input.
  for (const b of list) {
    const d = defOf(b.id), c = d.converts;
    if (!c) continue;
    b.prog = Math.min(1 + workOf(s, b) / c.every, (b.prog || 0) + workOf(s, b) / c.every);
    while (b.prog >= 1) {
      const outN = Object.values(c.out).reduce((a, n) => a + n, 0);
      if (!Object.entries(c.in).every(([k, n]) => (b.in?.[k] || 0) >= n) || total(b.out) + outN > OUT_CAP()) { b.prog = 1; break; }
      b.prog -= 1;
      for (const [k, n] of Object.entries(c.in)) { b.in[k] -= n; used[k] = (used[k] || 0) + n; }
      for (const [k, n] of Object.entries(c.out)) { put(b, 'out', k, n); made[k] = (made[k] || 0) + n; }
    }
  }
  // Everything that makes goods puts them into the building it faces.
  const stored = {};
  for (const b of list) { const d = defOf(b.id); if ((d.makes || d.converts || d.thresher) && total(b.out)) pushFrom(s, b, PUSH(d), stored); }
  // Wooden Chutes (id belt) slide on what's in them. They never pull: something has to put goods into them.
  for (const b of list) { const d = defOf(b.id); if (d.belt && total(b.out)) d.split ? splitFrom(s, b, d.belt, stored) : pushFrom(s, b, d.belt, stored); }
  // Hoppers pass on what they hold, then take from the building behind them (a crate,
  // a crab pot, anything with goods waiting). One step a floor, like a belt.
  for (const h of list.filter(b => defOf(b.id).hopper)) {
    const cap = defOf(h.id).hopper;
    pushFrom(s, h, cap, stored);
    const src = behind(s, h);
    if (!src) continue;
    const sd = defOf(src.id);
    if (sd.pot && src.held) { src.out = { ...(src.held.fish ? { fish: src.held.fish } : {}), ...(src.held.crab ? { crab: src.held.crab } : {}) }; src.held = null; }
    if ((sd.makes || sd.converts || sd.thresher || sd.pot || sd.crate || sd.hopper || sd.belt) && !src.hold && total(src.out)) {
      for (const [k, n] of Object.entries(src.out)) {
        if (!carries(h, k)) continue;
        // Only what the building in front has room for: a workshop full of Stormglass and out of
        // Herbs would otherwise leave the hopper holding Stormglass for good.
        const to = front(s, h), space = to && takes(to) ? room(s, to, k) - (h.out?.[k] || 0) : Infinity;
        const m = Math.min(n, room(s, h, k), space); if (m <= 0) continue;
        takeOut(src, k, m); put(h, 'out', k, m);
      }
    }
    if (sd.pot) { if (total(src.out)) src.held = { fish: src.out.fish || 0, crab: src.out.crab || 0 }; src.out = {}; } // what didn't fit goes back in the pot
  }
  // Shipping bins sell what's in them.
  for (const b of list.filter(b => defOf(b.id).bin)) {
    for (const [k, n] of Object.entries(b.out || {})) gold += n * shipPrice(k);
    b.out = {};
  }
  if (gold) { s.gold += gold; (s.farm ||= {}).shipped = (s.farm.shipped || 0) + gold; }
  // The last 30 floors of making and using, for the Production tab.
  const log = ((s.farm ||= {}).prod ||= []);
  log.push({ made, used, gold }); if (log.length > 30) log.splice(0, log.length - 30);
  return { gold, made, used, stored, loaded };
}

// ---- you, walking in ----

// Take everything out of a building's store into your supplies (or onto the shelf, for potions).
export function collect(s, b) {
  const got = { ...(b.out || {}) };
  for (const [k, n] of Object.entries(got)) toSupplies(s, k, n);
  b.out = {};
  return got;
}
// Fill a workshop's hopper from your supplies, up to a few batches of each input.
export function load(s, b) {
  const c = defOf(b.id).converts, got = {};
  if (!c) return got;
  for (const k of Object.keys(c.in)) {
    const n = Math.min(room(s, b, k), s.supplies?.[k] || 0);
    if (n > 0) { s.supplies[k] -= n; put(b, 'in', k, n); got[k] = n; }
  }
  return got;
}
// Walking into a factory building: take its goods, and top up its inputs. Returns a line, or null.
export function tend(s, b) {
  const d = defOf(b.id);
  if (!(d.makes || d.converts || d.thresher || d.crate || d.hopper || d.belt)) return null;
  const got = collect(s, b), fed = load(s, b), parts = [];
  if (Object.keys(got).length) parts.push(`You take out ${listText(got)}.`);
  if (Object.keys(fed).length) parts.push(`You load in ${listText(fed)}.`);
  if (!parts.length) parts.push(d.converts && Object.keys(d.converts.in).every(k => !room(s, b, k)) ? 'Nothing to take out yet, and its input is full.' : d.converts ? `Nothing to take out, and you've nothing it needs. It wants ${listText(d.converts.in)} a batch.` : 'Nothing in it yet.');
  return parts.join(' ');
}
// By hand, one thing at a time, from a workshop's or crate's panel. Each returns how many moved.
const inStore = b => defOf(b.id).converts ? 'in' : 'out';
export function putIn(s, b, k, n) {
  const have = isPotion(k) ? s.potions[k] || 0 : s.supplies?.[k] || 0;
  n = Math.min(n, have, room(s, b, k));
  if (n <= 0) return 0;
  toSupplies(s, k, -n); put(b, inStore(b), k, n);
  return n;
}
export function takeBack(s, b, store, k, n) {
  if (store !== 'in' && store !== 'out') return 0;
  const o = b[store] || {};
  n = Math.min(n, o[k] || 0);
  if (n <= 0) return 0;
  o[k] -= n; if (o[k] <= 0) delete o[k];
  toSupplies(s, k, n);
  return n;
}
export const inputCap = (b, k) => defOf(b.id).converts.in[k] * BATCHES();
// What a workshop is up to: 'working', 'short' (with what it still needs for a batch), 'full' (its output has no
// room) or 'stopped' (something noisy next to it). batches: how many its input is enough for. floors: until the next one.
export function workshopState(s, b) {
  const c = defOf(b.id).converts, rate = workOf(s, b) / c.every;
  const batches = Math.min(...Object.entries(c.in).map(([k, n]) => Math.floor((b.in?.[k] || 0) / n)));
  const need = Object.fromEntries(Object.entries(c.in).map(([k, n]) => [k, Math.max(0, n - (b.in?.[k] || 0))]).filter(([, n]) => n));
  const floors = rate > 0 ? Math.max(1, Math.ceil((1 - (b.prog || 0)) / rate - 1e-9)) : null;
  const state = !batches ? 'short' : total(b.out) + total(c.out) > OUT_CAP() ? 'full' : floors == null ? 'stopped' : 'working';
  return { state, batches, need, floors, every: rate > 0 ? 1 / rate : null };
}
// Put n of k from your supplies (or shelf) in the bin. It sells at the end of the next floor.
export function ship(s, b, k, n) {
  const have = isPotion(k) ? s.potions[k] || 0 : s.supplies?.[k] || 0;
  n = Math.min(n, have);
  if (n <= 0 || !shipPrice(k)) return 0;
  if (isPotion(k)) s.potions[k] -= n; else s.supplies[k] -= n;
  put(b, 'out', k, n);
  return n;
}
// What a building wants marked over it: ! goods waiting to take, ? a workshop with nothing to work on.
export function mark(s, b) {
  const d = defOf(b.id);
  if ((d.makes || d.converts || d.thresher || d.crate) && total(b.out) > 0) return '!';
  if (d.converts && !Object.entries(d.converts.in).every(([k, n]) => (b.in?.[k] || 0) >= n)) return '?';
  return '';
}
export const storeText = b => [b.in && total(b.in) ? `Input: ${listText(b.in)}.` : '', b.out && total(b.out) ? `Output: ${listText(b.out)}.` : ''].filter(Boolean).join(' ');
// How full a building's input and output are, 0 to 1, for the little bars on the map.
export function fill(b) {
  const d = defOf(b.id);
  const inCap = d.converts ? Object.values(d.converts.in).reduce((a, n) => a + n * BATCHES(), 0) : 0;
  const outCap = d.crate || d.hopper || d.belt || ((d.makes || d.converts) ? OUT_CAP() : d.thresher ? OUT_CAP() * 2 : 0);
  return { in: inCap ? Math.min(1, total(b.in) / inCap) : null, out: outCap ? Math.min(1, total(b.out) / outCap) : null };
}
