// Buildings you put up in town, from data/buildings.json. No DOM here: placing,
// moving and taking down buildings, how hard each one works (its neighbours),
// and what the town does each time you come home (a trip).
//
// A save keeps them in s.buildings: [{ uid, id, x, y, prog }], where prog is
// how far a maker has got towards its next thing. Supplies are in s.supplies.
import { D } from './data.js';
import { mealEffects, mealTrip } from './cooking.js';
import { museumEffects } from './museum.js';

const B = () => D.buildings;
export const defOf = id => B().buildings[id];
export const supplyOf = dungeonId => Object.entries(B().supplies).find(([, v]) => v.dungeon === dungeonId && !v.ingredient)?.[0] || null;
// A dungeon's cooking ingredient, for the tavern: it only drops once the tavern is open.
export const ingredientOf = dungeonId => Object.entries(B().supplies).find(([, v]) => v.dungeon === dungeonId && v.ingredient)?.[0] || null;
export const supplyName = id => B().supplies[id]?.name || id;
const built = s => s.buildings || [];
export const countOf = (s, id) => built(s).filter(b => b.id === id).length;
export const has = (s, id) => countOf(s, id) > 0;

// What shows on the build list: its dungeon cleared, and room for another.
export const available = s => Object.entries(B().buildings).filter(([, d]) => (!d.requires || s.clears?.[d.requires] > 0) && (!d.needs || s.upgrades?.includes(d.needs)));
export const atMax = (s, id) => defOf(id).max != null && countOf(s, id) >= defOf(id).max;
// What the next one of a kind costs. A building with 'growth' costs that much more for
// every one of its kind already standing: Tobin's run out of the easy materials.
export const costFor = (s, id) => { const d = defOf(id), k = (d.growth || 1) ** countOf(s, id);
  return Object.fromEntries(Object.entries(d.cost).map(([r, n]) => [r, Math.ceil(n * k)])); };
export function canAfford(s, id) {
  return Object.entries(costFor(s, id)).every(([k, n]) => (k === 'gold' ? s.gold : s.supplies?.[k] || 0) >= n);
}
// "30 gold, 3 Timber"
export const costText = cost => Object.entries(cost).map(([k, n]) => `${n} ${k === 'gold' ? 'gold' : supplyName(k)}`).join(', ');

// ---- where a building can go ----

const town = () => D.town;
const W = () => town().map[0].length, H = () => town().map.length;
// The town's map as this save sees it. Digits on the map are land you buy with
// one of Tobin's field upgrades (deed1..deed3: footbridge, hedgerow, drains): open once built, wild
// scrub ('w') until then.
export const rowsFor = s => town().map.map(r => r.replace(/[1-9]/g, d => s?.upgrades?.includes('deed' + d) || globalThis.GQ_UNLOCK_ALL ? '.' : 'w'));
const ring = (x, y) => [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]].map(([dx, dy]) => [x + dx, y + dy]);
const placeTiles = p => { const out = []; for (let dy = 0; dy < p.h; dy++) for (let dx = 0; dx < p.w; dx++) out.push([p.x + dx, p.y + dy]); return out; };

// Tiles that are never built on and stay reachable: places, everyone who ever
// stands in town (whether they're here yet or not), the gate and where you arrive.
function fixedBlocks() {
  const T = town(), out = new Map();
  for (const p of T.places) for (const [x, y] of placeTiles(p)) out.set(`${x},${y}`, { kind: 'place', p });
  for (const f of T.folk) for (const at of [f, f.greet].filter(Boolean)) out.set(`${at.x},${at.y}`, { kind: 'folk', f });
  if (T.gate) out.set(`${T.gate.x},${T.gate.y}`, { kind: 'gate' });
  return out;
}

// A building standing where something fixed has since moved in (Tobin and his
// workshop arrived after the first towns were built) moves to the nearest free grass.
export function fixOverlaps(s) {
  const fixed = fixedBlocks(), rows = rowsFor(s); let moved = 0;
  for (const b of built(s)) {
    if (!fixed.has(`${b.x},${b.y}`) && rows[b.y]?.[b.x] === '.') continue;
    const spots = [];
    for (let y = 0; y < H(); y++) for (let x = 0; x < W(); x++) spots.push([x, y, Math.abs(x - b.x) + Math.abs(y - b.y)]);
    spots.sort((a, c) => a[2] - c[2]);
    const to = spots.find(([x, y]) => !whyNot(s, x, y, b));
    if (to) { b.x = to[0]; b.y = to[1]; moved++; }
  }
  return moved;
}

// Why (x, y) won't do for a building, or null if it will. 'skip' is a building
// being moved, which doesn't count as in the way.
export function whyNot(s, x, y, skip = null, id = skip?.id) {
  const T = town(), ch = rowsFor(s)[y]?.[x];
  if (id && defOf(id)?.nearWater && ch === '.' && !ring(x, y).some(([nx, ny]) => rowsFor(s)[ny]?.[nx] === '~')) return 'Crab pots have to touch the pond.';
  if (x < 0 || y < 0 || x >= W() || y >= H()) return 'Off the edge of town.';
  if (ch !== '.') return ch === ',' ? 'Keep the path clear.' : ch === '_' ? 'Not in the town proper. Build out in the fields, south of town.' : ch === 'w' ? 'Not open yet. Tobin can open this field up: see his workshop.' : 'Only on open grass.';
  if (fixedBlocks().has(`${x},${y}`)) return 'Something already stands there.';
  const [sx, sy] = T.start;
  if (x === sx && y === sy) return 'That\'s where you come home to.';
  if (built(s).some(b => b !== skip && b.x === x && b.y === y)) return 'Something already stands there.';
  return reachable(s, x, y, skip) ? null : 'That would wall something off.';
}

// With a building at (x, y), can you still walk from where you arrive to
// every place, every townsperson, the gate and every building?
function reachable(s, nx, ny, skip) {
  const T = town(), w = W(), h = H(), block = new Uint8Array(w * h), rows = rowsFor(s);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if ('T#~w'.includes(rows[y][x])) block[y * w + x] = 1;
  // The gate opens in time, so it counts as a way through; nothing can be built on it all the same.
  const fixed = fixedBlocks();
  for (const [k, v] of fixed) if (v.kind !== 'gate') { const [x, y] = k.split(',').map(Number); block[y * w + x] = 1; }
  const others = built(s).filter(b => b !== skip);
  for (const b of others) block[b.y * w + b.x] = 1;
  block[ny * w + nx] = 1;
  const [sx, sy] = T.start, seen = new Uint8Array(w * h), q = [[sx, sy]];
  seen[sy * w + sx] = 1;
  while (q.length) {
    const [x, y] = q.pop();
    for (const [ax, ay] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
      if (ax < 0 || ay < 0 || ax >= w || ay >= h) continue;
      const i = ay * w + ax;
      if (!seen[i] && !block[i]) { seen[i] = 1; q.push([ax, ay]); }
    }
  }
  // Something is reachable when you can stand next to it (side by side, not on a corner).
  const touch = tiles => tiles.some(([x, y]) => [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]].some(([ax, ay]) => ax >= 0 && ay >= 0 && ax < w && ay < h && seen[ay * w + ax]));
  const wants = [...T.places.map(placeTiles), ...T.folk.flatMap(f => [[[f.x, f.y]], ...(f.greet ? [[[f.greet.x, f.greet.y]]] : [])]), ...(T.gate ? [[[T.gate.x, T.gate.y]]] : []),
    ...others.map(b => [[b.x, b.y]]), [[nx, ny]]];
  return wants.every(touch);
}

// ---- how hard a building works ----

// What's next to (x, y): buildings (not 'skip') and the town's own places.
export function neighboursAt(s, x, y, skip = null) {
  const near = ring(x, y), key = new Set(near.map(([a, b]) => `${a},${b}`));
  const bs = built(s).filter(b => b !== skip && key.has(`${b.x},${b.y}`));
  const ps = town().places.filter(p => placeTiles(p).some(([a, b]) => key.has(`${a},${b}`)));
  return { buildings: bs, places: ps };
}

// A building of kind id at (x, y): its work (1 = 100%) and where it comes from,
// as [[name, +0.25], ...].
export function workAt(s, id, x, y, skip = null) {
  const d = defOf(id), { buildings, places } = neighboursAt(s, x, y, skip), parts = [];
  for (const n of buildings) {
    const nd = defOf(n.id), v = nd.boosts?.[id] ?? (n.id !== id ? nd.boosts?.['*'] : undefined);
    if (v) parts.push([nd.name, v]);
    // Two of a kind side by side split the trade.
    else if (n.id === id && d.crowded) parts.push([`another ${d.name}`, -d.crowded]);
  }
  for (const p of places) if (d.near?.[p.id]) parts.push([p.name, d.near[p.id]]);
  return { work: Math.max(0, 1 + parts.reduce((t, [, v]) => t + v, 0)), parts };
}
export const workOf = (s, b) => workAt(s, b.id, b.x, b.y, b).work;
// What a building of kind id at (x, y) would give the buildings next to it: [[their name, +0.25], ...].
export function givesAt(s, id, x, y, skip = null) {
  const d = defOf(id);
  return neighboursAt(s, x, y, skip).buildings.map(n => [defOf(n.id).name, d.boosts?.[n.id] ?? (n.id !== id ? d.boosts?.['*'] : undefined)]).filter(([, v]) => v);
}
// Whether a building does something itself, or only helps (or hinders) its neighbours.
export const worksItself = id => { const d = defOf(id); return !!(d.makes || d.converts || d.plot || d.pot || d.mealRuns || d.benchXp || d.interest || d.salvage || d.forgive || d.run); };

// What a run-changing building gives, as text: '+3.8% XP earned'.
export const RUN_TEXT = { xpFind: 'XP earned', goldFind: 'gold found', magicFind: 'chance of magic or better gear', supplyFind: 'supplies', crowd: 'monsters on every floor', elite: 'more often for elite packs', hpPct: 'Health', crit: 'crit chance', dodge: 'dodge' };
export const runText = (k, v) => k === 'elite' ? `${Math.round(v * 1000) / 10}% more often for elite packs` : `+${Math.round(v * 1000) / 10}% ${RUN_TEXT[k]}`;

// What every building adds up to: read where each one acts.
export function townEffects(s) {
  const e = { benchXp: 0, forgive: 0, salvage: null, run: {} };
  for (const b of built(s)) {
    const d = defOf(b.id), w = workOf(s, b);
    // Buildings that change your runs: gold, XP, magic find, supplies, how crowded floors are, how often elites come.
    if (d.run) for (const [k, v] of Object.entries(d.run)) e.run[k] = (e.run[k] || 0) + v * w;
    if (d.benchXp) e.benchXp += d.benchXp * w;
    if (d.forgive) e.forgive += d.forgive;
    if (d.salvage) e.salvage = Object.fromEntries(Object.entries(d.salvage).map(([k, v]) => [k, v * w]));
  }
  // Meals at the tavern, rare fish on your cottage wall, and the museum.
  const add = run => { for (const [k, v] of Object.entries(run || {})) e.run[k] = (e.run[k] || 0) + v; };
  add(mealEffects(s));
  for (const f of s.fish?.wall || []) add(D.fishing?.catches[f.id]?.run);
  add(museumEffects(s)); // filled wings at the museum
  return e;
}

// ---- putting them up, moving them, taking them down ----

let uids = 0;
const nextUid = s => Math.max(uids, ...built(s).map(b => b.uid || 0)) + 1;

export function build(s, id, x, y) {
  const d = defOf(id);
  if (!d || atMax(s, id) || !canAfford(s, id) || whyNot(s, x, y, null, id)) return false;
  const paid = costFor(s, id);
  for (const [k, n] of Object.entries(paid)) { if (k === 'gold') s.gold -= n; else s.supplies[k] -= n; }
  (s.buildings ||= []).push({ uid: uids = nextUid(s), id, x, y, prog: 0, ...(d.growth ? { paid } : {}) });
  return true;
}
export function moveBuilding(s, uid, x, y) {
  const b = built(s).find(b => b.uid === uid);
  if (!b || whyNot(s, x, y, b)) return false;
  b.x = x; b.y = y;
  return true;
}
// What taking a building down gives back: the dearest price paid for one of its kind.
export function refundOf(s, uid) {
  const b = built(s).find(b => b.uid === uid);
  if (!b) return null;
  const total = x => Object.values(x.paid || defOf(x.id).cost).reduce((t, n) => t + n, 0);
  const top = built(s).filter(x => x.id === b.id).sort((x, y) => total(y) - total(x))[0];
  return { ...(top?.paid || b.paid || defOf(b.id).cost) };
}
// Everything it cost comes back, so nothing you build is a mistake for good.
export function takeDown(s, uid) {
  const b = built(s).find(b => b.uid === uid);
  if (!b) return false;
  // Copies get dearer, so taking one down refunds the dearest price paid for that kind
  // (the copy that paid it takes this one's price instead). Building it again costs exactly that.
  const total = x => Object.values(x.paid || defOf(x.id).cost).reduce((t, n) => t + n, 0);
  const top = built(s).filter(x => x.id === b.id && x.paid).sort((x, y) => total(y) - total(x))[0];
  if (top && top !== b && b.paid) [top.paid, b.paid] = [b.paid, top.paid];
  for (const [k, n] of Object.entries(b.paid || defOf(b.id).cost)) { if (k === 'gold') s.gold += n; else s.supplies[k] = (s.supplies[k] || 0) + n; }
  s.buildings = built(s).filter(x => x !== b);
  return true;
}

// ---- the town at work ----

// Coming home from a run, however it ended: makers get on with it, the Counting
// House pays out. Returns lines for the summary ("The gardens grew a Health Potion.").
export function townTrip(s) {
  const lines = [], made = {};
  s.trips = (s.trips || 0) + 1;
  for (const b of built(s)) {
    const d = defOf(b.id), w = workOf(s, b);
    if (d.makes) {
      b.prog = (b.prog || 0) + w / d.makes.every;
      while (b.prog >= 1) { b.prog -= 1; made[d.makes.item] = (made[d.makes.item] || 0) + 1; }
    }
    if (d.interest) {
      const pay = Math.min(Math.round(d.interest.cap * w), Math.floor(s.gold * d.interest.rate * w));
      if (pay > 0) { s.gold += pay; lines.push(`The ${d.name} paid ${pay} gold.`); }
    }
  }
  lines.push(...convertTrip(s));
  for (const [item, n] of Object.entries(made)) {
    if (B().supplies[item]) { (s.supplies ||= {})[item] = (s.supplies[item] || 0) + n; lines.push(`Your town made ${n} ${supplyName(item)}.`); continue; }
    s.potions[item] = (s.potions[item] || 0) + n;
    const name = D.items.consumables[item]?.name || item;
    lines.push(`Your town made ${n} ${name}${n > 1 ? 's' : ''}. They're on your cottage shelf.`);
  }
  lines.push(...mealTrip(s));
  return lines;
}

// Workshops (Mill, Sawmill, Smelter, Apothecary, Still) turn supplies into other things.
// Each builds up work every trip; when a batch is due it takes its inputs from your
// supplies, or waits, full, until they're there. First-stage workshops go first, so a
// Sawmill's Planks are there for anything that needs them later the same trip.
// What they make goes straight into your supplies, or onto the cottage shelf for potions.
function convertTrip(s) {
  const lines = [], did = {}, waiting = new Set();
  const list = built(s).filter(b => defOf(b.id).converts).sort((a, b) => (defOf(a.id).stage || 1) - (defOf(b.id).stage || 1));
  for (const b of list) {
    const d = defOf(b.id), c = d.converts, w = workOf(s, b);
    b.prog = Math.min(c.every > 1 ? 1 + w / c.every : 2, (b.prog || 0) + w / c.every);
    while (b.prog >= 1) {
      if (!Object.entries(c.in).every(([k, n]) => (s.supplies?.[k] || 0) >= n)) { b.prog = 1; waiting.add(d.name); break; }
      b.prog -= 1;
      for (const [k, n] of Object.entries(c.in)) s.supplies[k] -= n;
      for (const [k, n] of Object.entries(c.out)) {
        if (B().supplies[k]) (s.supplies ||= {})[k] = (s.supplies[k] || 0) + n; else s.potions[k] = (s.potions[k] || 0) + n;
      }
      (did[b.id] ||= { name: d.name, n: 0 }).n++;
    }
  }
  for (const [id, t] of Object.entries(did)) {
    const c = defOf(id).converts, x = k => B().supplies[k] ? supplyName(k) : D.items.consumables[k]?.name || k;
    const side = o => Object.entries(o).map(([k, n]) => `${n * t.n} ${x(k)}`).join(' and ');
    lines.push(`Your ${t.name}${built(s).filter(b => b.id === id).length > 1 ? 's' : ''} turned ${side(c.in)} into ${side(c.out)}.`);
  }
  if (waiting.size) lines.push(`Waiting on supplies: ${[...waiting].join(', ')}.`);
  return lines;
}

// How long until a maker's next thing, in trips, for its tooltip.
export function tripsLeft(s, b) {
  const d = defOf(b.id), w = workOf(s, b);
  if (!d.makes || w <= 0) return null;
  return Math.max(1, Math.ceil((1 - (b.prog || 0)) * d.makes.every / w));
}

// On Idle with the Salvager, gear up to the rarity you chose is broken into the
// dungeon's supply instead of coming home. Returns [kept, supplies].
export function salvageBag(s, bag, upTo, dungeonId) {
  const sv = townEffects(s).salvage, sup = supplyOf(dungeonId);
  if (!sv || !upTo || upTo === 'off' || !sup) return [bag, 0];
  let n = 0;
  const kept = bag.filter(it => {
    if (it.unique || it.locked || Object.keys(D.gear.rarity).indexOf(it.rarity) > Object.keys(D.gear.rarity).indexOf(upTo) || !sv[it.rarity]) return true;
    n += sv[it.rarity];
    return false;
  });
  n = Math.round(n * (D.dungeons[dungeonId]?.supplyRate ?? 1)); // salvage thins with the dungeon's drops too
  return [kept, n];
}

// ---- classes taught in town ----
// Some classes come from a building, not a dungeon (data/buildings.json, townClasses).
// Learning one is a permanent spend, once its teacher's conditions are met.
export const townClassIds = () => Object.keys(B().townClasses || {});
export const townClassOf = id => B().townClasses?.[id];
export function classNeeds(s, id) {
  const tc = townClassOf(id), out = [];
  for (const n of tc.needs || []) {
    if (n.building) out.push({ text: `A ${defOf(n.building).name} standing in town`, ok: has(s, n.building) });
    if (n.potions) { const k = s.lifetime?.potions || 0; out.push({ text: `Drink ${n.potions} potions on your runs (${Math.min(k, n.potions)} so far)`, ok: k >= n.potions }); }
    if (n.clear) out.push({ text: `Clear ${D.dungeons[n.clear].name}`, ok: s.clears?.[n.clear] > 0 });
  }
  return out;
}
export const canPayFor = (s, cost) => Object.entries(cost).every(([k, n]) => (k === 'gold' ? s.gold : s.supplies?.[k] || 0) >= n);
export function canLearn(s, id) {
  const tc = townClassOf(id);
  return !!tc && !s.unlocked.includes(id) && !!s.upgrades?.includes(tc.at) && classNeeds(s, id).every(n => n.ok) && canPayFor(s, tc.cost);
}
export function learnClass(s, id) {
  if (!canLearn(s, id)) return false;
  for (const [k, n] of Object.entries(townClassOf(id).cost)) { if (k === 'gold') s.gold -= n; else s.supplies[k] -= n; }
  s.unlocked.push(id);
  return true;
}
