// The farm factory. No DOM here.
// Everything in the fields runs on the town clock, one dungeon floor at a time, so
// buildings work on a shared schedule. Makers and workshops keep what they make in
// their own little store (b.out) until you walk in and take it, or a Hopper carries
// it on. Workshops take their inputs from their own hopper (b.in), which you fill by
// walking in with the goods, or which a Thresher or Hopper next door fills for you.
//
//   Crop Plot --(Thresher)--> Mill --(Hopper)--> Bakery --(Hopper)--> Shipping Bin
//
// Movers are aimed. A Thresher picks the plots around it and puts what it picked into
// the one tile it faces; a Hopper takes from the tile behind it and puts into the tile
// in front. So where a mover stands, and which way it faces, is the puzzle.
import { D } from './data.js';
import { defOf, workOf, supplyName, DIRS, dirOf } from './buildings.js';

const F = () => D.farm;
const built = s => s.buildings || [];
const total = o => Object.values(o || {}).reduce((a, n) => a + n, 0);
const isPotion = k => !!D.items.consumables[k];
export const itemName = (k, n = 2) => isPotion(k) ? `${D.items.consumables[k].name}${n === 1 ? '' : 's'}` : supplyName(k);
export const listText = o => Object.entries(o).filter(([, n]) => n > 0).map(([k, n]) => `${n} ${itemName(k, n)}`).join(', ');
const OUT_CAP = () => F().factory?.outCap ?? 12;
const BATCHES = () => F().factory?.inBatches ?? 3;
const near = (a, b) => a !== b && Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) === 1;
const neighbours = (s, b) => built(s).filter(o => near(o, b));
const at = (s, x, y) => built(s).find(o => o.x === x && o.y === y);
export const front = (s, b) => { const [dx, dy] = DIRS[dirOf(b)]; return at(s, b.x + dx, b.y + dy); };
export const behind = (s, b) => { const [dx, dy] = DIRS[dirOf(b)]; return at(s, b.x - dx, b.y - dy); };

// ---- what a building can take or give ----

// How many of k this building would take right now.
export function room(s, b, k) {
  const d = defOf(b.id);
  if (d.converts) { const need = d.converts.in[k]; return need ? Math.max(0, need * BATCHES() - (b.in?.[k] || 0)) : 0; }
  if (d.crate) return Math.max(0, d.crate - total(b.out));
  if (d.bin) return shipPrice(k) > 0 ? Infinity : 0;
  return 0;
}
function put(b, store, k, n) { const o = (b[store] ||= {}); o[k] = (o[k] || 0) + n; }
function takeOut(b, k, n) { b.out[k] -= n; if (b.out[k] <= 0) delete b.out[k]; }
export const shipPrice = k => F().ship?.[k] || 0;
// What can take goods: workshops that use them, crates, and the bin (which sells them).
const RANK = b => { const d = defOf(b.id); return d.converts ? 0 : d.crate ? 1 : d.bin ? 2 : 9; }; // 9: takes nothing
function pushFrom(s, from, src, cap) {
  let moved = 0;
  const t0 = front(s, from), takers = t0 && RANK(t0) < 9 && t0 !== src ? [t0] : [];
  for (const [k, n0] of Object.entries(src.out || {})) {
    let n = n0;
    for (const t of takers) {
      if (moved >= cap || n <= 0) break;
      const m = Math.min(n, room(s, t, k), cap - moved);
      if (m <= 0) continue;
      takeOut(src, k, m); n -= m; moved += m;
      if (defOf(t.id).converts) put(t, 'in', k, m); else put(t, 'out', k, m);
    }
  }
  return moved;
}

// ---- one floor passes ----

// Returns { shipped gold, made: {k: n} } so the caller can sum the floors for the run summary.
export function factoryFloor(s) {
  const made = {}; let gold = 0;
  const list = built(s);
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
      for (const [k, n] of gives) put(t, 'out', k, n);
      const id = p.crop.id; p.crop = null; (s.farm ||= {}).harvests = (s.farm.harvests || 0) + 1;
      if (d.replant && Object.entries(c.seed).every(([k, n]) => (k === 'gold' ? s.gold : s.supplies?.[k] || 0) >= n)) {
        for (const [k, n] of Object.entries(c.seed)) { if (k === 'gold') s.gold -= n; else s.supplies[k] -= n; }
        p.crop = { id, grown: 0 };
      }
    }
    pushFrom(s, t, t, d.thresher);
  }
  // Hoppers carry from anything next to them that has a store (makers, workshops,
  // threshers, crab pots) to anything next to them that takes it.
  for (const h of list.filter(b => defOf(b.id).hopper)) {
    let left = defOf(h.id).hopper;
    for (const src of [behind(s, h)].filter(Boolean)) {
      const sd = defOf(src.id);
      if (sd.pot && src.held) { src.out = { ...(src.held.fish ? { fish: src.held.fish } : {}), ...(src.held.crab ? { crab: src.held.crab } : {}) }; src.held = null; }
      if (!(sd.makes || sd.converts || sd.thresher || sd.pot) || !total(src.out)) continue;
      left -= pushFrom(s, h, src, left);
      if (sd.pot && total(src.out)) { src.held = { fish: src.out.fish || 0, crab: src.out.crab || 0 }; } // what didn't fit goes back in the pot
      if (sd.pot) src.out = {};
    }
  }
  // Workshops work through their hoppers.
  for (const b of list) {
    const d = defOf(b.id), c = d.converts;
    if (!c) continue;
    b.prog = Math.min(1 + workOf(s, b) / c.every, (b.prog || 0) + workOf(s, b) / c.every);
    while (b.prog >= 1) {
      const outN = Object.values(c.out).reduce((a, n) => a + n, 0);
      if (!Object.entries(c.in).every(([k, n]) => (b.in?.[k] || 0) >= n) || total(b.out) + outN > OUT_CAP()) { b.prog = 1; break; }
      b.prog -= 1;
      for (const [k, n] of Object.entries(c.in)) b.in[k] -= n;
      for (const [k, n] of Object.entries(c.out)) { put(b, 'out', k, n); made[k] = (made[k] || 0) + n; }
    }
  }
  // Shipping bins sell what's in them.
  for (const b of list.filter(b => defOf(b.id).bin)) {
    for (const [k, n] of Object.entries(b.out || {})) gold += n * shipPrice(k);
    b.out = {};
  }
  if (gold) { s.gold += gold; (s.farm ||= {}).shipped = (s.farm.shipped || 0) + gold; }
  return { gold, made };
}

// ---- you, walking in ----

// Take everything out of a building's store into your supplies (or onto the shelf, for potions).
export function collect(s, b) {
  const got = { ...(b.out || {}) };
  for (const [k, n] of Object.entries(got)) {
    if (isPotion(k)) s.potions[k] = (s.potions[k] || 0) + n; else (s.supplies ||= {})[k] = (s.supplies[k] || 0) + n;
  }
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
  if (!(d.makes || d.converts || d.thresher || d.crate)) return null;
  const got = collect(s, b), fed = load(s, b), parts = [];
  if (Object.keys(got).length) parts.push(`You take out ${listText(got)}.`);
  if (Object.keys(fed).length) parts.push(`You load in ${listText(fed)}.`);
  if (!parts.length) parts.push(d.converts ? `Nothing to take out, and you've nothing it needs. It wants ${listText(d.converts.in)} a batch.` : 'Nothing in it yet.');
  return parts.join(' ');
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
export const storeText = b => [b.in && total(b.in) ? `Waiting to go in: ${listText(b.in)}.` : '', b.out && total(b.out) ? `Ready to take: ${listText(b.out)}.` : ''].filter(Boolean).join(' ');
