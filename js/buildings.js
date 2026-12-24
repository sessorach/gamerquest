// Buildings you put up in town, from data/buildings.json. No DOM here: placing,
// moving and taking down buildings, how hard each one works (its neighbours),
// and what the town does each time you come home (a trip).
//
// A save keeps them in s.buildings: [{ uid, id, x, y, prog }], where prog is
// how far a maker has got towards its next thing. Supplies are in s.supplies.
import { D, An } from './data.js';
import { mealEffects, mealTrip } from './cooking.js';
import { museumEffects } from './museum.js';
import { mayorStats, mayorTrip } from './mayor.js';
import { boardTrip } from './board.js';
import { settlersTrip, settlerEffects } from './settlers.js';
import { petEffects } from './pets.js';
import { feastTrip, feastEffects } from './gold.js';

const B = () => D.buildings;
export const defOf = id => B().buildings[id];
export const supplyOf = dungeonId => Object.entries(B().supplies).find(([, v]) => v.dungeon === dungeonId && !v.ingredient)?.[0] || null;
// A dungeon's cooking ingredient, for the tavern: it only drops once the tavern is open.
export const ingredientOf = dungeonId => Object.entries(B().supplies).find(([, v]) => v.dungeon === dungeonId && v.ingredient)?.[0] || null;
// supplyName('ingots') is 'Ingots', and supplyName('ingots', 1) is 'Ingot'.
const single = w => (/berries$/.test(w) ? w.replace(/ies$/, 'y') : /nses$/.test(w) ? w.slice(0, -2) : w.replace(/([^s])s$/, '$1'));
export const supplyName = (id, n = 2) => { const w = B().supplies[id]?.name || id; return n === 1 ? single(w) : w; };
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
export const costText = cost => Object.entries(cost).map(([k, n]) => `${n} ${k === 'gold' ? 'gold' : supplyName(k, n)}`).join(', ');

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
  // Folk who live inside a room (Hilde, Peg, Ottilie) stand at room coordinates, not on the town map.
  for (const f of T.folk) if (!f.room) for (const at of [f, f.greet].filter(Boolean)) out.set(`${at.x},${at.y}`, { kind: 'folk', f });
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
  if (reachable(s, x, y, skip, id)) return null;
  const b = inTheWay(s);
  return b && b !== skip ? `Your ${defOf(b.id).name} is blocking the way in. Move it first.` : 'That would wall something off.';
}

// With a building at (x, y), can you still walk from where you arrive to
// every place, every townsperson, the gate and every building?
// Movers (Threshers, Hoppers) and helpers like Wells and Lanterns never need you to walk up
// to them, so they can sit in the middle of a block of plots or workshops.
const handsOff = id => { const d = id && defOf(id); return !!d && !!(d.thresher || d.hopper || d.belt || d.cart || (d.boosts && !d.makes && !d.converts && !d.plot && !d.run && !d.pot)); };
// Everywhere you can walk from where you arrive, with these buildings up (and one more at nx, ny),
// and how much open grass that leaves cut off.
function flood(s, others, nx, ny) {
  const T = town(), w = W(), h = H(), block = new Uint8Array(w * h), rows = rowsFor(s);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if ('T#~w'.includes(rows[y][x])) block[y * w + x] = 1;
  // The gate opens in time, so it counts as a way through; nothing can be built on it all the same.
  const fixed = fixedBlocks();
  for (const [k, v] of fixed) if (v.kind !== 'gate') { const [x, y] = k.split(',').map(Number); block[y * w + x] = 1; }
  for (const b of others) block[b.y * w + b.x] = 1;
  if (nx != null) block[ny * w + nx] = 1;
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
  let cut = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (rows[y][x] === '.' && !seen[y * w + x] && !block[y * w + x]) cut++;
  return { seen, cut };
}
// A gap or two closed off between buildings is fine. More than this and you've shut a way in.
const POCKET = 6;
// The building that's shutting off a field already, if one is: moving it opens the way again.
// (Build mode asks about every tile at once, so the answer's kept until the layout changes.)
let wayKey = '', wayUid = null;
export function inTheWay(s) {
  const all = built(s), key = all.map(b => `${b.uid}@${b.x},${b.y}`).join() + '|' + (s.upgrades || []).filter(u => /^deed/.test(u));
  if (key !== wayKey) {
    const cut = flood(s, all).cut;
    wayKey = key; wayUid = cut <= POCKET ? null : all.find(b => flood(s, all.filter(o => o !== b)).cut < cut - POCKET)?.uid ?? null;
  }
  return all.find(b => b.uid === wayUid) || null;
}
function reachable(s, nx, ny, skip, newId) {
  const T = town(), w = W(), h = H(), others = built(s).filter(b => b !== skip), { seen, cut } = flood(s, others, nx, ny);
  if (cut > POCKET && cut > flood(s, others).cut + POCKET) return false;
  // Something is reachable when you can stand next to it (side by side, not on a corner).
  const touch = tiles => tiles.some(([x, y]) => [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]].some(([ax, ay]) => ax >= 0 && ay >= 0 && ax < w && ay < h && seen[ay * w + ax]));
  // Field buildings can be reached on a corner too (you can step diagonally), which leaves
  // room to pack workshops and movers together.
  const corner = tiles => tiles.some(([x, y]) => [-1, 0, 1].some(dx => [-1, 0, 1].some(dy => { const ax = x + dx, ay = y + dy; return (dx || dy) && ax >= 0 && ay >= 0 && ax < w && ay < h && seen[ay * w + ax]; })));
  const wants = [...T.places.map(placeTiles), ...T.folk.filter(f => !f.room).flatMap(f => [[[f.x, f.y]], ...(f.greet ? [[[f.greet.x, f.greet.y]]] : [])]), ...(T.gate ? [[[T.gate.x, T.gate.y]]] : []),
  ];
  const mine = [...others.filter(b => !handsOff(b.id)).map(b => [[b.x, b.y]]), ...(handsOff(skip?.id ?? newId) ? [] : [[[nx, ny]]])];
  return wants.every(touch) && mine.every(corner);
}

// Standing at (x, y) with no way back to the road? The nearest tile that has one, or null if you're fine.
// (The checks above leave small pockets alone, and you can be standing in one.)
export function wayOut(s, x, y) {
  const w = W(), h = H(), { seen } = flood(s, built(s)), T = town();
  if (x < 0 || y < 0 || x >= w || y >= h || seen[y * w + x]) return null;
  const q = [[x, y]], been = new Set([y * w + x]), solid = (ax, ay) => 'T#~w'.includes(rowsFor(s)[ay][ax]) || fixedBlocks().has(`${ax},${ay}`) || built(s).some(b => b.x === ax && b.y === ay);
  for (let i = 0; i < q.length; i++) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { // you walk diagonally too
    const ax = q[i][0] + dx, ay = q[i][1] + dy, k = ay * w + ax;
    if (ax < 0 || ay < 0 || ax >= w || ay >= h || been.has(k)) continue;
    if (seen[k]) return null;
    been.add(k); if (!solid(ax, ay)) q.push([ax, ay]);
  }
  let best = null, far = Infinity;
  for (let ay = 0; ay < h; ay++) for (let ax = 0; ax < w; ax++) { const d = Math.max(Math.abs(ax - x), Math.abs(ay - y)) + (Math.abs(ax - x) + Math.abs(ay - y)) / 99; if (seen[ay * w + ax] && d < far && !(ax === T.start[0] && ay === T.start[1] && far < Infinity)) { best = { x: ax, y: ay }; far = d; } }
  return best;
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
export const RUN_TEXT = { xpFind: 'XP earned', goldFind: 'gold found', magicFind: 'chance of magic or better gear', rareFind: 'chance of rare and unique gear', supplyFind: 'supplies', crowd: 'monsters on every floor', elite: 'more often for elite packs', hpPct: 'Health', crit: 'crit chance', dodge: 'dodge' };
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
  add(feastEffects(s)); // the town feast's rares
  for (const f of s.fish?.wall || []) add(D.fishing?.catches[f.id]?.run);
  add(museumEffects(s)); // filled wings at the museum
  add(mayorStats(s)); // townsfolk who like their mayor
  add(petEffects(s)); // happy pets, a tiny bit each
  add(settlerEffects(s)); // settlers who moved in
  return e;
}

// ---- putting them up, moving them, taking them down ----

let uids = 0;
const nextUid = s => Math.max(uids, ...built(s).map(b => b.uid || 0)) + 1;

// Facing, for buildings you aim (Threshers, Hoppers): 0 up, 1 right, 2 down, 3 left.
export const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
export const DIR_NAMES = ['up', 'right', 'down', 'left'];
export const aimed = id => { const d = defOf(id); return !!(d?.thresher || d?.hopper || d?.belt || d?.converts || d?.makes); };
export const dirOf = b => b.dir ?? 1;
export function build(s, id, x, y, dir = 1) {
  const d = defOf(id);
  if (!d || atMax(s, id) || !canAfford(s, id) || whyNot(s, x, y, null, id)) return false;
  const paid = costFor(s, id);
  for (const [k, n] of Object.entries(paid)) { if (k === 'gold') s.gold -= n; else s.supplies[k] -= n; }
  (s.buildings ||= []).push({ uid: uids = nextUid(s), id, x, y, prog: 0, ...(d.growth ? { paid } : {}), ...(aimed(id) ? { dir } : {}) });
  return true;
}
export function moveBuilding(s, uid, x, y, dir) {
  const b = built(s).find(b => b.uid === uid);
  if (!b || whyNot(s, x, y, b)) return false;
  b.x = x; b.y = y;
  if (dir != null && aimed(b.id)) b.dir = dir;
  return true;
}
// The tiles a building would reach from (x, y) facing dir, for the build view's colours:
// area: what it works on or helps (green for helpers, blue for a Thresher's plots);
// from: where a Hopper takes from (blue); to: where a mover puts things (orange).
export function reachOf(id, x, y, dir = 1) {
  const d = defOf(id), ring8 = ring(x, y), [dx, dy] = DIRS[dir];
  if (d.thresher) return { pick: ring8.filter(([ax, ay]) => !(ax === x + dx && ay === y + dy)), to: [[x + dx, y + dy]] };
  if (d.hopper) { const r = d.reach || 1; return { from: [[x - dx * r, y - dy * r]], to: [[x + dx * r, y + dy * r]] }; }
  if (d.cart) return { to: ring8 };
  if (d.split) return { to: [3, 1].map(t => { const [ax, ay] = DIRS[(dir + t) % 4]; return [x + ax, y + ay]; }) };
  if (d.belt) return { to: [[x + dx, y + dy]] };
  if (d.converts || d.makes) return { to: [[x + dx, y + dy]], ...(d.boosts ? { help: ring8 } : {}) };
  if (d.boosts) return { help: ring8 };
  return {};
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
  // So does the seed of anything still planted.
  for (const [k, n] of Object.entries(b.crop ? D.farm.crops[b.crop.id].seed : {})) { if (k === 'gold') s.gold += n; else s.supplies[k] = (s.supplies[k] || 0) + n; }
  // Whatever was inside it, input or output, goes to your supplies.
  const inside = {};
  for (const store of [b.in, b.out, b.held]) for (const [k, n] of Object.entries(store || {})) if (n > 0) {
    if (D.items.consumables[k]) s.potions[k] = (s.potions[k] || 0) + n; else s.supplies[k] = (s.supplies[k] || 0) + n;
    inside[k] = (inside[k] || 0) + n;
  }
  s.buildings = built(s).filter(x => x !== b);
  return { inside };
}

// ---- the town at work ----

// Coming home from a run, however it ended: makers get on with it, the Counting
// House pays out. Returns lines for the summary ("The gardens grew a Health Potion.").
// Turning round before you've cleared a floor isn't a trip, or the town would work for free
// (one step into the Warren and an Escape Scroll used to restock the Trader).
export function townTrip(s, floors = 1) {
  const lines = [];
  if (floors < 1) return lines;
  s.trips = (s.trips || 0) + 1;
  for (const b of built(s)) {
    const d = defOf(b.id), w = workOf(s, b);
    if (d.interest) {
      const pay = Math.min(Math.round(d.interest.cap * w), Math.floor(s.gold * d.interest.rate * w));
      if (pay > 0) { s.gold += pay; lines.push(`The ${d.name} paid ${pay} gold.`); }
    }
  }
  lines.push(...mealTrip(s));
  lines.push(...feastTrip(s));
  lines.push(...mayorTrip(s));
  lines.push(...boardTrip(s));
  lines.push(...settlersTrip(s));
  return lines;
}

// How long until a maker's or workshop's next batch, in dungeon floors, for its tooltip.
export function floorsLeft(s, b) {
  const d = defOf(b.id), w = workOf(s, b), every = d.makes?.every || d.converts?.every;
  if (!every || w <= 0) return null;
  return Math.max(1, Math.ceil((1 - Math.min(1, b.prog || 0)) * every / w));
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
    if (n.building) out.push({ text: `${An(defOf(n.building).name)} standing in town`, ok: has(s, n.building) });
    if (n.potions) { const k = s.lifetime?.potions || 0; out.push({ text: `Drink ${n.potions} potions on your runs (${Math.min(k, n.potions)} so far)`, ok: k >= n.potions }); }
    if (n.meals) { const k = s.lifetime?.meals || 0; out.push({ text: `Eat ${n.meals} meals at the tavern (${Math.min(k, n.meals)} so far)`, ok: k >= n.meals }); }
    if (n.mapped) { const k = s.lifetime?.mapped || 0; out.push({ text: `See at least nine tenths of a floor before you leave it, ${n.mapped} times (${Math.min(k, n.mapped)} so far)`, ok: k >= n.mapped }); }
    if (n.fish) { const k = s.fish?.total || 0; out.push({ text: `Catch ${n.fish} fish (${Math.min(k, n.fish)} so far)`, ok: k >= n.fish }); }
    if (n.count) { const k = n.count === 'harvests' ? s.farm?.harvests || 0 : s.lifetime?.[n.count] || 0; out.push({ text: `${n.say.replace('{n}', n.n)} (${Math.min(k, n.n)} so far)`, ok: k >= n.n }); }
    if (n.pets) { const k = (s.pets || []).length; out.push({ text: `Have ${n.pets} pets at the pet house (${Math.min(k, n.pets)} so far)`, ok: k >= n.pets }); }
    if (n.shows) { const k = Object.values(s.arena?.wins || {}).filter(Boolean).length; out.push({ text: `Win ${n.shows} different fights at the Showground (${Math.min(k, n.shows)} so far)`, ok: k >= n.shows }); }
    if (n.gadgets) { const k = (s.upgrades || []).filter(u => u.startsWith('chore') && u !== 'chorewheel').length; out.push({ text: `Own ${n.gadgets} of Tobin's gadgets (${Math.min(k, n.gadgets)} so far)`, ok: k >= n.gadgets }); }
    if (n.classes) out.push({ text: `Know ${n.classes.map(c => `the ${D.classes[c].name}`).join(' and ')}`, ok: n.classes.every(c => s.unlocked.includes(c)) });
    if (n.goose) out.push({ text: s.goose ? 'Be found by a goose' : "Be found by a goose (keep an eye on the notice board)", ok: !!s.goose });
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
