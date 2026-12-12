// Crops, crab pots and the chore wheel (data/farm.json). No DOM here.
// Time in town is counted in floors cleared: farmTick(s, n) moves it on n.
// Plots and pots are buildings (data/buildings.json): a plot keeps
// b.crop = { id, grown } and a pot keeps b.held = { fish, crab }.
import { D } from './data.js';
import { defOf, workOf, supplyName } from './buildings.js';
import { donateAll, museumOpen } from './museum.js';
import { gamble, gamblePrice } from './smith.js';

const F = () => D.farm;
const built = s => s.buildings || [];
export const cropOf = id => F().crops[id];
export const has = (s, id) => !!(s.upgrades?.includes(id) || globalThis.GQ_UNLOCK_ALL);
// Crops you can plant: their dungeon cleared.
export const crops = s => Object.entries(F().crops).filter(([, c]) => !c.requires || s.clears?.[c.requires] > 0);
export const ripe = b => b.crop && b.crop.grown >= cropOf(b.crop.id).ticks;
export const ticksLeft = (s, b) => { const w = workOf(s, b) || 1; return Math.max(1, Math.ceil((cropOf(b.crop.id).ticks - b.crop.grown) / w)); };

const have = (s, k) => k === 'gold' ? s.gold : s.supplies?.[k] || 0;
export const canSow = (s, id) => Object.entries(cropOf(id).seed).every(([k, n]) => have(s, k) >= n);
export function sow(s, b, id) {
  if (b.crop || !canSow(s, id)) return false;
  for (const [k, n] of Object.entries(cropOf(id).seed)) { if (k === 'gold') s.gold -= n; else s.supplies[k] -= n; }
  b.crop = { id, grown: 0 };
  return true;
}
// "3 Vegetables", "a Health Potion", "600 gold"
export const givesText = g => Object.entries(g).map(([k, n]) => k === 'gold' ? `${n} gold`
  : D.items.consumables[k] ? `${n === 1 ? 'a' : n} ${D.items.consumables[k].name}${n > 1 ? 's' : ''}` : `${n} ${supplyName(k)}`).join(' and ');
function give(s, g) {
  for (const [k, n] of Object.entries(g)) {
    if (k === 'gold') s.gold += n;
    else if (D.items.consumables[k]) s.potions[k] = (s.potions[k] || 0) + n;
    else (s.supplies ||= {})[k] = (s.supplies[k] || 0) + n;
  }
}
export function harvest(s, b) {
  if (!ripe(b)) return null;
  const c = cropOf(b.crop.id); b.crop = null;
  give(s, c.gives); (s.farm ||= {}).harvests = (s.farm.harvests || 0) + 1;
  return c;
}
// Whatever a crab pot holds, into your supplies.
export function emptyPot(s, b) {
  const h = b.held; if (!h || !(h.fish || h.crab)) return null;
  give(s, { ...(h.fish ? { fish: h.fish } : {}), ...(h.crab ? { crab: h.crab } : {}) }); b.held = null;
  return h;
}
export const potCount = b => (b.held?.fish ? b.held.fish / F().pot.fish : 0) + (b.held?.crab || 0);

// n floors pass in town. Returns lines for the run summary.
export function farmTick(s, n, rnd = Math.random) {
  if (!n) return [];
  s.clock = (s.clock || 0) + n;
  const P = F().pot; let ripened = 0, caught = 0;
  for (const b of built(s)) {
    const d = defOf(b.id);
    if (d.plot && b.crop && !ripe(b)) { b.crop.grown += n * workOf(s, b); if (ripe(b)) ripened++; }
    if (d.pot) {
      b.prog = (b.prog || 0) + n * workOf(s, b) / P.every;
      while (b.prog >= 1 && potCount(b) < P.cap) {
        b.prog -= 1; const h = (b.held ||= {});
        if (rnd() < P.crabChance) h.crab = (h.crab || 0) + 1; else h.fish = (h.fish || 0) + P.fish;
        caught++;
      }
      if (potCount(b) >= P.cap) b.prog = Math.min(b.prog, 1);
    }
  }
  const out = [];
  if (ripened) out.push(`${n} floor${n > 1 ? 's' : ''} passed in town. ${ripened} crop${ripened > 1 ? 's are' : ' is'} ready to pick.`);
  if (caught) out.push(`Your crab pots caught ${caught} thing${caught > 1 ? 's' : ''}.`);
  return out;
}

// ---- the chore wheel ----
// Each spoke is a Tobin upgrade, and switched on or off at the wheel (s.chores[id] === false is off).
export const choreOn = (s, id) => has(s, id) && s.chores?.[id] !== false;
// The route board: where Repeat goes after a run in 'from'. The next dungeon on your
// route after it, in the road's order, wrapping round; the same one without a route.
export function routeNext(s, from) {
  if (!choreOn(s, 'route')) return from;
  const order = Object.keys(D.dungeons), on = order.filter(d => s.route?.includes(d) && s.clears?.[d]);
  if (!on.length) return from;
  const i = order.indexOf(from);
  return on.find(d => order.indexOf(d) > i) || on[0];
}
const RANK = { normal: 0, magic: 1, rare: 2, unique: 3 };
// Would auto-sell take this item? Never uniques, quest or locked items, or anything better than what's equipped there.
export function sellsItem(s, it, charLevel, better) {
  if (!it || it.unique || it.locked || it.quest) return false;
  if (better?.(it)) return false;
  if (choreOn(s, 'sellnormal') && it.rarity === 'normal') return true;
  if (choreOn(s, 'sellmagic') && it.rarity === 'magic') return true;
  if (choreOn(s, 'selllevel') && RANK[it.rarity] < 3 && (it.ilvl || 0) <= charLevel - 10) return true;
  return false;
}
// Runs when you get home. bag: what came home this run (already in the stash).
// price(it) and better(it) come from the caller, so this file needn't know gear rules.
export function runChores(s, { bag = [], charLevel = 1, price = () => 0, better = null } = {}) {
  const out = [];
  if (!has(s, 'chorewheel')) return out;
  if (choreOn(s, 'choreharvest')) {
    const got = [];
    for (const b of built(s)) if (defOf(b.id).plot && ripe(b)) {
      const id = b.crop.id, c = harvest(s, b); got.push(c.name);
      if (choreOn(s, 'chorereplant')) sow(s, b, id);
    }
    if (got.length) out.push(`The chore wheel: picked ${got.length} crop${got.length > 1 ? 's' : ''}${choreOn(s, 'chorereplant') ? ' and replanted what it could' : ''}.`);
  }
  if (choreOn(s, 'chorepots')) {
    let n = 0; for (const b of built(s)) if (defOf(b.id).pot && emptyPot(s, b)) n++;
    if (n) out.push(`The chore wheel: emptied ${n} crab pot${n > 1 ? 's' : ''}.`);
  }
  const sell = bag.filter(it => sellsItem(s, it, charLevel, better));
  if (sell.length) {
    const ids = new Set(sell.map(it => it.uid)); let gold = 0;
    for (const it of sell) gold += price(it);
    s.stash = s.stash.filter(it => !ids.has(it.uid)); s.gold += gold;
    out.push(`The chore wheel: sold ${sell.length} item${sell.length > 1 ? 's' : ''} you brought home, for ${gold} gold.`);
  }
  // Donations: what Ottilie will take without costing you an item or a heap.
  if (choreOn(s, 'choredonate') && museumOpen(s)) {
    const got = ['fish', 'junk', 'beasts'].flatMap(w => donateAll(s, w, charLevel)).filter(Boolean);
    if (got.length) out.push(`The chore wheel: gave the museum ${got.length === 1 ? got[0].name : `${got.length} new pieces`}.${got.some(x => x.full) ? ' A wing is full!' : got.some(x => x.half) ? ' A wing is half full.' : ''}${got.some(x => x.item) ? ` Ottilie left ${got.find(x => x.item).item.name} in your stash.` : ''}`);
  }
  // Gambling: gold above the floor goes to the smith, on the slots you picked.
  if (choreOn(s, 'choregamble') && has(s, 'forge')) {
    const g = s.gambling || {}, floor = g.floor ?? F().gamble.floor, slots = (g.slots?.length ? g.slots : D.gear.slots).filter(sl => D.gear.slots.includes(sl));
    let n = 0, spent = 0, kept = 0, sold = 0;
    while (n < F().gamble.maxPerTrip && slots.length && s.gold - gamblePrice(s) >= floor) {
      const p = gamblePrice(s);
      if (!gamble(s, slots[(g.next || 0) % slots.length])) break;
      g.next = ((g.next || 0) + 1) % slots.length; n++; spent += p;
      const it = s.stash.at(-1);
      if (better?.(it)) kept++;
      else { s.stash.pop(); const v = price(it); s.gold += v; sold += v; }
    }
    s.gambling = g;
    if (n) out.push(`The chore wheel: gambled ${n} time${n > 1 ? 's' : ''} at the smith for ${spent.toLocaleString('en')} gold. ${kept ? `Kept ${kept} upgrade${kept > 1 ? 's' : ''}` : 'No upgrades'}${sold ? `, and sold the rest for ${sold.toLocaleString('en')} gold` : ''}.`);
  }
  return out;
}
