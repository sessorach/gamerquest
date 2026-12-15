// Crops, crab pots and Tobin's gadgets (data/farm.json). No DOM here.
// Time in town is counted in floors cleared: farmTick(s, n) moves it on n,
// one floor at a time. The workshops and movers are in factory.js.
// Plots and pots are buildings (data/buildings.json): a plot keeps
// b.crop = { id, grown } and a pot keeps b.held = { fish, crab }.
import { D } from './data.js';
import { defOf, workOf, supplyName } from './buildings.js';
import { factoryFloor, listText } from './factory.js';
import { donateAll, museumOpen } from './museum.js';
import { gamble, gamblePrice } from './smith.js';
import { potionPrice } from './mayor.js';
import { runOrders } from './cooking.js';
import { hasRod, fishOf, catchOne, claimChallenge } from './fishing.js';
import { slotsFor, twoHanded, rarityRank, equipSlots, wornSet, tidySets, toVault, vaultRoom } from './gear.js';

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
  const P = F().pot; let ripened = 0, caught = 0, gold = 0; const made = {}, stored = {};
  // One floor at a time, so plots ripen before a Thresher looks at them and a
  // Mill's Flour is there for the Hopper next to it on the following floor.
  for (let i = 0; i < n; i++) {
    for (const b of built(s)) {
      const d = defOf(b.id);
      if (d.plot && b.crop && !ripe(b)) { b.crop.grown += workOf(s, b); if (ripe(b)) ripened++; }
      if (d.pot) {
        b.prog = (b.prog || 0) + workOf(s, b) / P.every;
        while (b.prog >= 1 && potCount(b) < P.cap) {
          b.prog -= 1; const h = (b.held ||= {});
          if (rnd() < P.crabChance) h.crab = (h.crab || 0) + 1; else h.fish = (h.fish || 0) + P.fish;
          caught++;
        }
        if (potCount(b) >= P.cap) b.prog = Math.min(b.prog, 1);
      }
    }
    const f = factoryFloor(s); gold += f.gold;
    for (const [k, m] of Object.entries(f.made)) made[k] = (made[k] || 0) + m;
    for (const [k, m] of Object.entries(f.stored)) stored[k] = (stored[k] || 0) + m;
  }
  const out = [];
  if (ripened) out.push(`${n} floor${n > 1 ? 's' : ''} passed in town. ${ripened} crop${ripened > 1 ? 's' : ''} ripened.`);
  if (caught) out.push(`Your crab pots caught ${caught} thing${caught > 1 ? 's' : ''}.`);
  if (Object.keys(made).length) out.push(`Your farm made ${listText(made)}.`);
  if (Object.keys(stored).length) out.push(`The storehouse sent ${listText(stored)} to your supplies.`);
  if (gold) out.push(`The shipping bin sold its load for ${gold} gold.`);
  return out;
}

// ---- Tobin's gadgets (ids say "chore" from when this was a chore wheel) ----
// Each gadget is a Tobin upgrade, switched on or off at the switchboard (s.chores[id] === false is off).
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
// Gear rules: one list, read top to bottom, for what happens to gear you bring home.
// The first rule an item matches decides: keep it, sell it, or put it in Saved items.
// A rule: { rarity: 'normal'|'magic'|'rare'|'any', old: bool (10+ item levels under you),
// stat: a stat key or null (has any of it), act: 'sell'|'save'|'keep' }.
// What each part needs from Tobin: selling plain gear the sorting hatch, magic the finer
// hatch, rares and the "old" test the old gear hatch, a stat test the valet's eye.
export const RULE_RARITIES = ['normal', 'magic', 'rare', 'any'];
export function ruleNeeds(r) {
  const n = new Set();
  if (r.act === 'sell') n.add(r.rarity === 'normal' ? 'sellnormal' : r.rarity === 'magic' ? 'sellmagic' : 'selllevel');
  if (r.act === 'save') n.add('sellnormal');
  if (r.old) n.add('selllevel');
  if (r.stat) n.add('valeteye');
  return [...n];
}
export const ruleLive = (s, r) => ruleNeeds(r).every(id => has(s, id));
// Your rules. An old save keeps what its hatches did, as rules, until you change them.
export function gearRules(s) {
  if (s.gearRules) return s.gearRules;
  const r = [];
  if (has(s, 'selllevel') && choreOn(s, 'selllevel')) r.push({ rarity: 'any', old: true, stat: null, act: 'sell' });
  if (has(s, 'sellmagic') && choreOn(s, 'sellmagic')) r.push({ rarity: 'magic', old: false, stat: null, act: 'sell' });
  if (has(s, 'sellnormal') && choreOn(s, 'sellnormal')) r.push({ rarity: 'normal', old: false, stat: null, act: 'sell' });
  return r;
}
export function ruleMatches(r, it, charLevel) {
  if (r.rarity !== 'any' && it.rarity !== r.rarity) return false;
  if (r.old && (it.ilvl || 0) > charLevel - 10) return false;
  if (r.stat && !(it.stats?.[r.stat] > 0)) return false;
  return true;
}
// What the rules do with an item: 'sell', 'save' or 'keep'. Never sells uniques,
// quest or locked items, or anything better than what's equipped there.
export function ruleFor(s, it, charLevel, better) {
  if (!it || it.quest) return 'keep';
  const r = gearRules(s).find(r => ruleLive(s, r) && ruleMatches(r, it, charLevel));
  if (!r) return 'keep';
  if (r.act === 'sell' && (it.unique || it.rarity === 'unique' || it.locked || better?.(it))) return 'keep';
  return r.act;
}
export const sellsItem = (s, it, charLevel, better) => ruleFor(s, it, charLevel, better) === 'sell';
// Runs when you get home. bag: what came home this run (already in the stash).
// price(it) and better(it) come from the caller, so this file needn't know gear rules.
export function runChores(s, { bag = [], charLevel = 1, price = () => 0, better = null } = {}) {
  const out = [];
  if (!has(s, 'chorewheel')) return out;
  // Peg's standing order: top your potions back up to what you carry, out of your gold.
  if (choreOn(s, 'chorerestock')) {
    let n = 0, spent = 0;
    for (const [id, c] of Object.entries(D.items.consumables)) {
      const cap = D.tuning.potionCap?.[id] ?? 0;
      const pr = potionPrice(s, id);
      while ((s.potions[id] || 0) < cap && s.gold >= pr) { s.potions[id] = (s.potions[id] || 0) + 1; s.gold -= pr; n++; spent += pr; }
    }
    if (n) out.push(`The order bell rang, and Peg sent up ${n} potions and scrolls for ${spent} gold.`);
  }
  // The pond line: a few casts on worms while you're away, and the Fisher's challenge handed in when it's done.
  if (choreOn(s, 'chorepond') && hasRod(s)) {
    const f = fishOf(s), bait = f.bait; f.bait = 'worms';
    let fish = 0, rare = 0, junk = 0;
    for (let i = 0; i < F().pond.casts; i++) {
      const o = catchOne(s, charLevel), k = o.c.kind;
      if (k === 'junk') junk++; else if (k === 'rare') rare++; else fish += o.fish || 0;
    }
    f.bait = bait;
    const c = claimChallenge(s);
    const got = [fish && `${fish} Fish`, rare && `${rare} rare fish for your creel`, junk && `${junk} piece${junk > 1 ? 's' : ''} of junk`].filter(Boolean);
    out.push(`The clockwork rod brought in ${got.length > 1 ? `${got.slice(0, -1).join(', ')} and ${got.at(-1)}` : got[0] || 'nothing'}.${c ? ` It handed in the Fisher's challenge for ${c.tokens} token${c.tokens > 1 ? 's' : ''}.` : ''}`);
  }
  const save = bag.filter(it => ruleFor(s, it, charLevel, better) === 'save'); let saved = 0;
  for (const it of save) if (s.stash.some(x => x.uid === it.uid) && toVault(s, it.uid)) saved++;
  if (saved) out.push(`Your gear rules put ${saved} item${saved > 1 ? 's' : ''} in Saved items.${save.length > saved ? ` ${save.length - saved} didn't fit.` : ''}`);
  const sell = bag.filter(it => sellsItem(s, it, charLevel, better));
  if (sell.length) {
    const ids = new Set(sell.map(it => it.uid)); let gold = 0;
    for (const it of sell) gold += price(it);
    s.stash = s.stash.filter(it => !ids.has(it.uid)); s.gold += gold;
    out.push(`Your gear rules sold ${sell.length} item${sell.length > 1 ? 's' : ''} you brought home, for ${gold} gold.`);
  }
  // Donations: what Ottilie will take without costing you an item or a heap.
  if (choreOn(s, 'choreorders')) {
    const sent = runOrders(s);
    if (sent.length) out.push(`The order spike sent out ${sent.length} of Hilde's orders for ${sent.reduce((t, o) => t + o.gold, 0)} gold.`);
  }
  if (choreOn(s, 'choredonate') && museumOpen(s)) {
    const got = ['fish', 'junk', 'beasts'].flatMap(w => donateAll(s, w, charLevel)).filter(Boolean);
    if (got.length) out.push(`The curio cart took the museum ${got.length === 1 ? got[0].name : `${got.length} new pieces`}.${got.some(x => x.full) ? ' A wing is full!' : got.some(x => x.half) ? ' A wing is half full.' : ''}${got.some(x => x.bundles) ? ` That filled ${got.flatMap(x => x.bundles || []).map(b => b.name).join(' and ')}, and Ottilie paid out.` : ''}${got.some(x => x.item) ? ` Ottilie left ${got.find(x => x.item).item.name} in your stash.` : ''}`);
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
    if (n) out.push(`The wager box paid for ${n} gamble${n > 1 ? 's' : ''} at the smith, ${spent.toLocaleString('en')} gold in all. ${kept ? `Kept ${kept} upgrade${kept > 1 ? 's' : ''}` : 'No upgrades'}${sold ? `, and sold the rest for ${sold.toLocaleString('en')} gold` : ''}.`);
  }
  // The valet: fills empty slots from your stash, best first. It never takes off
  // anything you have on, so a slot you've left empty on purpose (the offhand,
  // under a two-handed weapon) stays that way.
  if (choreOn(s, 'chorevalet')) out.push(...valet(s));
  return out;
}

// The job clerk: takes every job on the board and cashes in what you've finished.
// Runs after the run's claims are banked, so it's called from endRun, not runChores.
export function clerk(s, { isOpen, cash, refresh }) {
  if (!choreOn(s, 'choreclerk') || !s.upgrades?.includes('board')) return [];
  refresh(s, isOpen);
  const took = (s.bounties || []).filter(b => !b.taken);
  for (const b of took) b.taken = true;
  const n = s.claims?.length || 0, gold = (s.claims || []).reduce((a, c) => a + (c.reward.gold || 0), 0), xp = (s.claims || []).reduce((a, c) => a + (c.reward.xp || 0), 0);
  // Keep the level-up lines; the jobs themselves are summed up in one line.
  const ups = [];
  while (s.claims?.length) { const name = s.claims[0].name, line = cash(0), i = line.indexOf('. ', name.length); if (i >= 0) ups.push(line.slice(i + 2)); }
  if (!took.length && !n) return [];
  const paid = [gold && `${gold.toLocaleString('en')} gold`, xp && `${xp.toLocaleString('en')} XP`].filter(Boolean).join(' and ');
  return [`The pigeon post ${[n && `cashed in ${n} finished job${n > 1 ? 's' : ''}${paid ? ` for ${paid}` : ''}`, took.length && `took ${took.length} new one${took.length > 1 ? 's' : ''}`].filter(Boolean).join(', and ')}.`, ...ups];
}

// The valet. Out of the box it only fills empty slots. Tobin's add-ons let it
// swap in upgrades (with a margin, and sparing uniques), skip slots you've tagged,
// leave a saved gear set alone, and rank pieces by one stat you care about.
export function valetSettings(s) {
  const v = s.valet || {}, h = id => has(s, id);
  return {
    swap: h('valetswap') && !!v.swap, margin: h('valetswap') ? v.margin ?? 0 : 0, keepUniques: v.keepUniques ?? true,
    locks: h('valettags') ? v.locks || [] : [], leaveSets: h('valettags') && !!v.leaveSets,
    pref: h('valeteye') ? v.pref || null : null,
  };
}
const statOf = (it, k) => it?.stats?.[k] || 0;
// Is piece a better than piece b, by the valet's settings? With a stat picked,
// more of that stat wins outright; a tie falls back to rarity, then item level.
function valetBetter(a, b, o) {
  if (!b) return true;
  if (o.pref && statOf(a, o.pref) !== statOf(b, o.pref)) return statOf(a, o.pref) > statOf(b, o.pref);
  return rarityRank(a) > rarityRank(b) || (rarityRank(a) === rarityRank(b) && (a.ilvl || 0) >= (b.ilvl || 0) + Math.max(1, o.margin));
}
export function valet(s) {
  const o = valetSettings(s), put = [], swapped = [];
  if (o.leaveSets && wornSet(s) >= 0) return [];
  const rank = (a, b) => (o.pref ? statOf(b, o.pref) - statOf(a, o.pref) : 0) || rarityRank(b) - rarityRank(a) || (b.ilvl || 0) - (a.ilvl || 0);
  for (const sl of equipSlots()) {
    if (o.locks.includes(sl) || (sl === 'ring2' && o.locks.includes('ring'))) continue;
    const cur = s.equip[sl];
    if (sl === 'offhand' && twoHanded(s.equip.weapon)) continue;
    if (cur && (!o.swap || (o.keepUniques && cur.rarity === 'unique'))) continue;
    const fits = it => slotsFor(it).includes(sl) && !(sl === 'weapon' && twoHanded(it) && s.equip.offhand);
    const best = s.stash.filter(fits).sort(rank)[0];
    if (!best || (cur && !valetBetter(best, cur, o))) continue;
    s.stash = s.stash.filter(it => it !== best);
    if (cur) { s.stash.push(cur); swapped.push(`${best.name} for ${cur.name}`); } else put.push(best.name);
    s.equip[sl] = best;
  }
  if (swapped.length) tidySets(s);
  const and = l => l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l.at(-1)}` : l[0], out = [];
  if (put.length) out.push(`The clockwork valet equipped ${and(put)} in ${put.length > 1 ? 'empty slots' : 'an empty slot'}.`);
  if (swapped.length) out.push(`The clockwork valet swapped in ${and(swapped)}. What came off is in your stash, or in Saved items if a gear set uses it.`);
  return out;
}
