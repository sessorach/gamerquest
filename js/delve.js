// The Delve (design/DELVE.md): down the old well, with no bottom to it, and a long way between levels: it's meant to be a slog. Every
// other floor is a level harder. Past the first (always the Goblin Warren) each is built like a random floor of some dungeon you can
// get into, only bigger, so a build gets tried on everything. Every fifth floor has a boss. Past every second one there's a landing,
// where all you've found goes up in the bucket: a fall only costs you what you've found since.
// Tobin runs a ladder down past the landings you've reached, a stretch at a time, and you can start from the end of any stretch.
// The numbers are in data/delve.json. The page is in delveui.js. No DOM here.
import { D } from './data.js';
import { dungeonOpen, levelFor } from './game.js';
import { pick } from './rng.js';
import { canPayFor } from './buildings.js';

const V = () => D.delve;
export const delveOf = s => (s.delve ||= { v: 2, best: 0, cleared: 0, ladder: 0, from: 1, runs: 0, log: [] });
// What a run's place is called: a dungeon, or the Delve.
export const whereName = id => (id === 'delve' ? V().name : D.dungeons[id]?.name || '');

// ---- the floors ----

// How deep you are, in floors, and the level a floor's at.
export const depthOf = r => r.delve.from + r.floor;
export const levelAt = n => Math.ceil(n / V().perLevel);
export const bossFloor = n => n % V().bossEvery === 0;
export const landingAt = n => n % V().landEvery === 0;
// Its Health and damage on top of the level: read off between the points, then compounding past the last.
// These two tables go by level, not by floor.
export const toughAt = n => read(V().tough, n).map((x, k) => x * V().past[k] ** Math.max(0, n - V().tough.at(-1)[0]));
// A table of [level, number, number...], read off for level n: straight lines between the rows, level past either end.
function read(T, n) {
  const i = T.findIndex(t => n < t[0]), a = T[i - 1], b = T[i];
  return i > 0 ? b.slice(1).map((x, k) => a[k + 1] + (x - a[k + 1]) * (n - a[0]) / (b[0] - a[0])) : (i ? T.at(-1) : T[0]).slice(1);
}
// Which dungeon each floor is built like: { src, i }, i one of its floors. Never the same dungeon twice running.
function plan(s, r) {
  const n = depthOf(r), was = r.delve.plan.at(-1)?.src, open = Object.keys(D.dungeons).filter(id => dungeonOpen(s, id) && !(bossFloor(n) && !s.clears[id])); // a boss you haven't met stays where it is
  const src = n === 1 || !open.length ? V().first : pick(open.length > 1 ? open.filter(id => id !== was) : open), fl = D.dungeons[src].floors;
  return { src, i: bossFloor(n) ? fl.length - 1 : pick(fl.map((f, i) => i).filter(i => !fl[i].boss)) };
}
// r.dungeon for the floor you're on: the dungeon it's built like, at this depth, paying what the Delve pays there.
// XP and gold are paid as if the floor was no more than 'over' levels past the level you were when you climbed down (a trip can be worth ten levels,
// and if it went by your level now it'd be the best XP in the game). XP stops at 100 for good, where there's no
// dungeon to go by. Gear goes further, 'overGear', because getting to better gear than you should have is what the climb down's for. It stops
// somewhere so a lucky trip can't get you past the next three dungeons' walls. At level 100 there's nothing left to skip and both keep up with the floor.
const cap = (lvl, by) => lvl >= 100 ? Infinity : lvl + by, lvlOf = s => levelFor(s.totalXp || 0);
export const paidTo = (s, r = null) => cap(r?.delve.lvl ?? lvlOf(s), V().over), gearTo = s => cap(lvlOf(s), V().overGear);
// A floor of a dungeon, made bigger: 'size' times as wide and as high, with more in it to match (a bit less than the area, because tunnels don't
// get wider, only longer). A boss keeps its own floor as it is.
function bigger(d, f) {
  const k = f.boss ? 1 : V().size, area = k * k, more = k ** 1.5, up = (o, by) => o && Object.fromEntries(Object.entries(o).map(([key, v]) => [key, by[key] ? Array.isArray(v) ? v.map(x => Math.round(x * by[key])) : Math.round(v * by[key]) : v]));
  return { size: d.size.map(x => Math.round(x * k)), rooms: d.rooms && Math.round(d.rooms * area), forest: up(d.forest, { clusters: area, lone: area, bushes: area }), caves: up(d.caves, { branches: k }),
    f: { ...f, monsters: f.monsters * more, gold: Math.round(f.gold * more), items: Math.round(f.items * more) } };
}
export function delveDungeon(r) {
  const { src, i } = r.delve.plan.at(-1), d = D.dungeons[src], n = levelAt(depthOf(r)), [xp, gear, gold] = read(V().pay, n), { f, ...big } = bigger(d, d.floors[i]);
  return { ...d, ...big, name: V().name, floors: r.delve.plan.map((p, k) => k === r.floor ? f : D.dungeons[p.src].floors[p.i]), levels: [n, n], tough: toughAt(n), plate: V().plate, trouble: null, way: null,
    thin: gear, goldRate: gold, potionRate: V().potions / gear, xp: xp * (V().even[src] ?? 1) * D.tuning.xpGrowth.monster ** (r.delve.paid - n) };
}
// Down a floor (newFloor in game.js asks for this first).
export function nextDepth(s, r) {
  while (r.delve.plan.length <= r.floor) r.delve.plan.push(plan(s, r));
  r.delve.src = r.delve.plan.at(-1).src; r.delve.paid = Math.min(levelAt(depthOf(r)), 100, paidTo(s, r)); r.dungeon = delveDungeon(r);
  const d = delveOf(s); d.best = Math.max(d.best, depthOf(r));
}
// The start of a run: from which floor.
export const delveStart = s => ({ was: delveOf(s).best, lvl: lvlOf(s), from: delveOf(s).from <= s.delve.ladder + 1 ? s.delve.from : 1, plan: [], sent: [], sentGold: 0 });

// Whether Idle should stop here and give it back to you ('delveStop' in the settings): 'near' is once a trip, 'handOver' floors short of the
// deepest you've been, so you play the part that's any trouble. 'land' is on the stairs at every landing, where you could still go home.
export function handOver(r, how) {
  const n = depthOf(r), near = r.delve.was - V().handOver;
  if (how === 'near' ? near > r.delve.from && n >= near && !r.delve.handed : how === 'land' && landingAt(n) && r.portal && r.stairs && r.p.x === r.stairs.x && r.p.y === r.stairs.y && r.delve.handed !== n) return r.delve.handed = n;
  return 0;
}

// ---- the ladder ----

// Floors you can start on: the first, and the one under each stretch of the ladder.
export const startsOf = s => Array.from({ length: 1 + Math.floor(delveOf(s).ladder / V().ladderEvery) }, (_, i) => 1 + i * V().ladderEvery);
// The first stretch goes a good way down in one, past the floors nobody needs a ladder for.
export const nextLanding = s => Math.max(V().ladderFirst, delveOf(s).ladder + V().ladderEvery);
export function ladderCost(n) {
  const L = V().ladder, i = (n - V().ladderFirst) / V().ladderEvery, k = V().grow ** Math.max(0, i - L.length + 1);
  return Object.fromEntries(Object.entries(L[Math.min(i, L.length - 1)]).map(([id, c]) => [id, k === 1 ? c : id === 'gold' ? Math.round(c * k / 500) * 500 : Math.round(c * k)]));
}
export const canLadder = s => delveOf(s).cleared >= nextLanding(s) && canPayFor(s, ladderCost(nextLanding(s)));
export function buildLadder(s) {
  if (!canLadder(s)) return null;
  const n = nextLanding(s); for (const [k, c] of Object.entries(ladderCost(n))) if (k === 'gold') s.gold -= c; else s.supplies[k] -= c;
  s.delve.ladder = n; s.delve.from = n + 1;
  return n;
}

// ---- how it went ----

// The best each set of classes has done, because trying builds is what it's for. One line a set, deepest first.
export function noteRun(s, r, by = null) { // 'by' is what got you, if anything did
  const d = delveOf(s), floor = depthOf(r), classes = [...s.active], same = x => x.classes.length === classes.length && x.classes.every(c => classes.includes(c));
  const old = d.log.find(same), runs = (old?.runs || 0) + 1, sum = (old ? old.sum ?? old.floor * old.runs : 0) + floor, better = !old || floor > old.floor;
  d.runs++;
  d.log = [...d.log.filter(x => x !== old), better ? { classes, floor, from: r.delve.from, level: levelFor(s.totalXp || 0), runs, sum, ...(by ? { by } : {}) } : { ...old, runs, sum }]
    .sort((a, b) => b.floor - a.floor).slice(0, V().keep);
  return { floor, best: floor > r.delve.was, build: better && !!old };
}
