// The Old Ridge: a tower defense side game, off the east edge of town.
// Towers are bought once and kept; each copy has its own level. A map lets you
// place only so many. Holding a map pays older supplies; your best result on a
// map sets what the ridge watch pays for it, every so many floors cleared.
import { D } from './data.js';
import { canPay, thingsText } from './mayor.js';

const R = () => D.ridge;
export const towerDef = t => R().towers[t];
export const mapDef = id => R().maps.find(m => m.id === id);
export const ridgeOf = s => (s.ridge ||= { towers: [], best: {}, watch: false, watchMap: null, prog: 0 });
export const mapOpen = (s, m) => !m.after || (s.clears?.[m.after] || 0) > 0;
export const ridgeOpen = s => mapOpen(s, R().maps[0]);
function add(s, k, n) {
  if (k === 'gold') s.gold += n;
  else (s.supplies ||= {})[k] = (s.supplies[k] || 0) + n;
}
const pay = (s, cost) => { for (const [k, n] of Object.entries(cost)) add(s, k, -n); };
const give = (s, g) => { for (const [k, n] of Object.entries(g)) add(s, k, n); };
export const scale = (o, k) => Object.fromEntries(Object.entries(o).map(([r, n]) => [r, Math.max(1, Math.round(n * k))]));

// ---- your towers ----
export const owned = (s, t) => ridgeOf(s).towers.filter(c => c.type === t).length;
// A tower type opens once you can get its supplies: any dungeon that drops one of them, cleared.
export const towerOpen = (s, t) => Object.keys(towerDef(t).cost).every(k => k === 'gold' || (s.supplies?.[k] || 0) > 0 || supplyCleared(s, k));
function supplyCleared(s, k) {
  const dg = D.buildings.supplies[k]?.dungeon;
  return dg ? (s.clears?.[dg] || 0) > 0 : (s.supplies?.[k] || 0) > 0;
}
export const buyCost = (s, t) => scale(towerDef(t).cost, R().costGrowth ** owned(s, t));
export function buyTower(s, t) {
  const c = buyCost(s, t);
  if (!canPay(s, c)) return false;
  pay(s, c); ridgeOf(s).towers.push({ type: t, lvl: 0 });
  return true;
}
export const upCost = c => towerDef(c.type).up[c.lvl] || null;
export function upgrade(s, i) {
  const c = ridgeOf(s).towers[i], cost = c && upCost(c);
  if (!cost || !canPay(s, cost)) return false;
  pay(s, cost); c.lvl++;
  return true;
}
// A copy's numbers: the base, with each level it has bought laid over the top.
export function statsOf(c) {
  const d = towerDef(c.type), o = { range: d.range, dmg: d.dmg, every: d.every, slow: d.slow || 0, splash: !!d.splash, pierce: !!d.pierce };
  for (let i = 0; i < c.lvl; i++) Object.assign(o, d.levels[i]);
  return o;
}

// ---- a map ----
// The path, in order, from S to E: each step goes to the one path tile next to it it hasn't been on.
export function pathOf(m) {
  const g = m.grid, at = (x, y) => g[y]?.[x];
  let sx, sy; g.forEach((r, y) => { const x = r.indexOf('S'); if (x >= 0) { sx = x; sy = y; } });
  const out = [[sx, sy]], seen = new Set([`${sx},${sy}`]);
  for (;;) {
    const [x, y] = out[out.length - 1];
    if (at(x, y) === 'E') return out;
    const nx = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [x + dx, y + dy])
      .find(([a, b]) => !seen.has(`${a},${b}`) && ['=', 'E'].includes(at(a, b)));
    if (!nx) return out;
    seen.add(`${nx[0]},${nx[1]}`); out.push(nx);
  }
}
export const padsOf = m => m.grid.flatMap((r, y) => [...r].map((ch, x) => ch === 'o' ? [x, y] : null).filter(Boolean));

// A fight: plain data, moved on a tick at a time.
export function newFight(m, placed) {
  return { map: m.id, path: pathOf(m), placed: { ...placed }, wave: 0, queue: [], gobs: [], lives: R().lives, leaks: 0, held: 0,
    tick: 0, cool: {}, shots: [], done: false, won: false, gap: 0 };
}
function waveQueue(m, w) { const q = []; for (const [k, n] of Object.entries(m.waves[w])) for (let i = 0; i < n; i++) q.push(k); // mixed, runners last
  return q.sort((a, b) => R().goblins[a].speed - R().goblins[b].speed); }
const cheb = (a, b) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]));
export function step(s, f) {
  if (f.done) return f;
  const m = mapDef(f.map), G = R().goblins, end = f.path.length - 1;
  f.tick++; f.shots = [];
  if (!f.queue.length && !f.gobs.length) {
    if (f.started) { f.held++; if (f.wave >= m.waves.length) { f.done = true; f.won = f.lives > 0; return f; } }
    f.queue = waveQueue(m, f.wave++); f.started = true; f.gap = 0;
  }
  if (f.queue.length && f.gap-- <= 0) { const k = f.queue.shift(); f.gobs.push({ k, hp: Math.round(G[k].hp * m.hp), max: Math.round(G[k].hp * m.hp), pos: 0 }); f.gap = 1; }
  const tileOf = g => f.path[Math.min(end, Math.floor(g.pos))];
  // Towers act, then goblins move.
  const slow = new Map();
  for (const [pad, i] of Object.entries(f.placed)) {
    const c = ridgeOf(s).towers[i]; if (!c) continue;
    const st = statsOf(c), at = pad.split(',').map(Number);
    const near = f.gobs.filter(g => g.hp > 0 && cheb(at, tileOf(g)) <= st.range);
    if (st.slow) for (const g of near) slow.set(g, Math.max(slow.get(g) || 0, st.slow));
    if (!st.dmg || !near.length) continue;
    if ((f.cool[pad] = (f.cool[pad] || 0) - 1) > 0) continue;
    f.cool[pad] = st.every;
    const hit = st.splash ? near : [near.reduce((a, b) => b.pos > a.pos ? b : a)];
    for (const g of hit) { g.hp -= Math.max(1, st.dmg - (st.pierce ? 0 : G[g.k].armour || 0)); f.shots.push([at, tileOf(g)]); }
  }
  f.gobs = f.gobs.filter(g => g.hp > 0);
  for (const g of f.gobs) g.pos += G[g.k].speed * 0.5 * (1 - (slow.get(g) || 0));
  for (const g of f.gobs) if (g.pos >= end) { g.hp = 0; f.leaks++; f.lives -= g.k === 'chief' ? 3 : 1; }
  f.gobs = f.gobs.filter(g => g.hp > 0);
  if (f.lives <= 0) { f.lives = 0; f.done = true; f.won = false; }
  return f;
}
// Run a fight to its end without drawing it (for tests and the bot).
export function simulate(s, m, placed, cap = 5000) { const f = newFight(m, placed); while (!f.done && f.tick < cap) step(s, f); return f; }

// What a finished fight earned: each wave held pays the map's share, and the
// first time you reach a result on a map it pays a bonus on top.
export function stepsOf(m, f) {
  const n = Object.keys(f.placed).length, out = [];
  if (f.won) out.push(0);
  if (f.won && !f.leaks) out.push(1);
  if (f.won && !f.leaks && n <= m.limit - 1) out.push(2);
  return out;
}
export function settle(s, f) {
  const m = mapDef(f.map), r = ridgeOf(s), got = {}, lines = [];
  const held = Math.min(f.held, m.waves.length);
  if (held) { const g = scale(m.pay, held / m.waves.length); give(s, g); Object.assign(got, g); }
  const prev = r.best[m.id] ?? -1;
  for (const i of stepsOf(m, f)) if (i > prev) {
    const st = R().steps[i], b = scale(m.pay, st.bonus); give(s, b); lines.push(`First time ${st.name.toLowerCase()} on ${m.name}: ${thingsText(b)}.`);
    r.best[m.id] = i;
  }
  return { held, got, lines, best: r.best[m.id] ?? -1 };
}

// ---- the ridge watch ----
export const watchCost = () => R().watch.cost;
export function buyWatch(s) { const r = ridgeOf(s); if (r.watch || !canPay(s, watchCost())) return false; pay(s, watchCost()); r.watch = true; return true; }
export const watchPays = (s, id) => { const m = mapDef(id), b = ridgeOf(s).best[id]; return m && b >= 0 ? scale(m.idle, R().steps[b].mult) : null; };
// n floors pass. Returns lines for the run summary.
export function ridgeTick(s, n) {
  const r = s.ridge; if (!r?.watch || !r.watchMap || !n) return [];
  const per = watchPays(s, r.watchMap); if (!per) return [];
  r.prog = (r.prog || 0) + n; let times = 0;
  while (r.prog >= R().watch.every) { r.prog -= R().watch.every; times++; }
  if (!times) return [];
  const g = scale(per, times); give(s, g);
  return [`The ridge watch held ${mapDef(r.watchMap).name}: ${thingsText(g)}.`];
}
