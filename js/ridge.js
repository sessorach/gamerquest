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
  const d = towerDef(c.type), keys = ['range', 'dmg', 'every', 'slow', 'knock', 'poison', 'stun', 'aura', 'earn', 'boost'];
  const o = Object.fromEntries(keys.map(k => [k, d[k] || 0]));
  for (const k of ['splash', 'pierce', 'blast', 'reveal', 'air', 'double']) o[k] = !!d[k];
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
export function newFight(m, placed, s) {
  const earn = s ? Object.values(placed).reduce((t, i) => t + (statsOf(ridgeOf(s).towers[i] || { type: 'archer', lvl: 0 }).earn || 0), 0) : 0;
  return { map: m.id, path: pathOf(m), placed: { ...placed }, wave: 0, queue: [], gobs: [], lives: R().lives, leaks: 0, held: 0,
    tick: 0, cool: {}, shots: [], done: false, won: false, gap: 0, earn };
}
function waveQueue(m, w) { const q = []; for (const [k, n] of Object.entries(m.waves[w])) for (let i = 0; i < n; i++) q.push(k);
  return q.sort((a, b) => R().goblins[a].speed - R().goblins[b].speed); }
const cheb = (a, b) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]));
const spawn = (m, k, pos = 0) => { const hp = Math.round(R().goblins[k].hp * m.hp); return { k, hp, max: hp, pos, psn: 0, pt: 0, stun: 0 }; };
export function step(s, f) {
  if (f.done) return f;
  const m = mapDef(f.map), G = R().goblins, end = f.path.length - 1;
  f.tick++; f.shots = [];
  if (!f.queue.length && !f.gobs.length) {
    if (f.started) { f.held++; if (f.wave >= m.waves.length) { f.done = true; f.won = f.lives > 0; return f; } }
    f.queue = waveQueue(m, f.wave++); f.started = true; f.gap = 0;
  }
  if (f.queue.length && f.gap-- <= 0) { f.gobs.push(spawn(m, f.queue.shift())); f.gap = 1; }
  const tileOf = g => f.path[Math.min(end, Math.floor(g.pos))];
  const towers = Object.entries(f.placed).map(([pad, i]) => { const c = ridgeOf(s).towers[i]; return c && { pad, at: pad.split(',').map(Number), st: statsOf(c) }; }).filter(Boolean);
  // Lanterns show up sneaks; banners lift the towers next to them.
  const lit = new Map();
  for (const t of towers) if (t.st.reveal) for (const g of f.gobs) if (cheb(t.at, tileOf(g)) <= t.st.range) lit.set(g, Math.max(lit.get(g) || 0, t.st.boost || 0));
  const lift = t => 1 + Math.max(0, ...towers.filter(b => b.st.aura && b !== t && cheb(b.at, t.at) <= b.st.range).map(b => b.st.aura));
  const seen = g => !G[g.k].sneak || lit.has(g);
  const hurt = (g, n, pierce) => { g.hp -= Math.max(1, Math.round((n - (pierce ? 0 : G[g.k].armour || 0)) * (1 + (lit.get(g) || 0)))); };
  const slow = new Map();
  for (const t of towers) {
    const st = t.st;
    const near = f.gobs.filter(g => g.hp > 0 && cheb(t.at, tileOf(g)) <= st.range && seen(g) && (!G[g.k].fly || st.air || st.splash || st.poison));
    if (st.slow) for (const g of near) if (!G[g.k].fly) slow.set(g, Math.max(slow.get(g) || 0, st.slow));
    if (!near.length || !(st.dmg || st.knock || st.poison || st.stun)) continue;
    if ((f.cool[t.pad] = (f.cool[t.pad] || 0) - 1) > 0) continue;
    f.cool[t.pad] = st.every;
    const lead = [...near].sort((a, b) => b.pos - a.pos);
    if (st.poison) for (const g of near) { g.psn = Math.max(g.psn, st.poison); g.pt = 6; f.shots.push([t.at, tileOf(g)]); }
    if (st.stun) for (const g of near) if (!G[g.k].fly) g.stun = Math.max(g.stun, st.stun);
    if (st.knock) { const g = lead.find(x => !G[x.k].fly); if (g) { g.pos = Math.max(0, g.pos - st.knock); f.shots.push([t.at, tileOf(g)]); } }
    if (!st.dmg) continue;
    const dmg = st.dmg * lift(t);
    let hit = st.splash ? near : lead.slice(0, st.double ? 2 : 1);
    if (st.blast) { const c = tileOf(hit[0]); hit = f.gobs.filter(g => g.hp > 0 && !G[g.k].fly && cheb(c, tileOf(g)) <= 1); }
    for (const g of hit) { hurt(g, dmg, st.pierce); f.shots.push([t.at, tileOf(g)]); }
  }
  // Stings, shamans, and goblins that burst into more goblins.
  for (const g of f.gobs) if (g.pt > 0 && g.hp > 0) { g.hp -= g.psn; g.pt--; }
  if (f.tick % 4 === 0) for (const sh of f.gobs) if (G[sh.k].heal && sh.hp > 0) for (const g of f.gobs) if (g.hp > 0 && Math.abs(g.pos - sh.pos) <= 1.5) g.hp = Math.min(g.max, g.hp + G[sh.k].heal);
  const born = [];
  for (const g of f.gobs) if (g.hp <= 0 && G[g.k].splits) for (const [k, n] of Object.entries(G[g.k].splits)) for (let i = 0; i < n; i++) born.push(spawn(m, k, Math.max(0, g.pos - i * 0.3)));
  f.gobs = f.gobs.filter(g => g.hp > 0).concat(born);
  for (const g of f.gobs) { if (g.stun > 0) { g.stun--; continue; } g.pos += G[g.k].speed * 0.5 * (1 - (slow.get(g) || 0)); }
  for (const g of f.gobs) if (g.pos >= end) { g.hp = 0; f.leaks++; f.lives -= g.k === 'chief' ? 3 : 1; }
  f.gobs = f.gobs.filter(g => g.hp > 0);
  if (f.lives <= 0) { f.lives = 0; f.done = true; f.won = false; }
  return f;
}
// Run a fight to its end without drawing it (for tests and the bot).
export function simulate(s, m, placed, cap = 5000) { const f = newFight(m, placed, s); while (!f.done && f.tick < cap) step(s, f); return f; }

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
  if (held) { const g = scale(m.pay, held / m.waves.length * (1 + (f.earn || 0))); give(s, g); Object.assign(got, g); }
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
