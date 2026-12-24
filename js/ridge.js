// The Old Ridge: a tower defense side game, off the east edge of town.
// Towers are bought once and kept; each copy has its own level. A map lets you
// place only so many. Holding a map pays older supplies; your best result on a
// map sets what the ridge watch pays for it, every so many floors cleared.
import { D } from './data.js';
import { canPay, thingsText } from './mayor.js';

const R = () => D.ridge;
export const towerDef = t => R().towers[t];
export const mapDef = id => R().maps.find(m => m.id === id);
export const ridgeOf = s => { const r = (s.ridge ||= { towers: [], best: {}, clean: {}, watchMap: null, prog: 0 });
  r.clean ||= {}; if (r.watch) { (s.upgrades ||= []).includes('choreridge') || s.upgrades.push('choreridge'); delete r.watch; } // the old hired lookout is the horn now
  for (const k of Object.keys(r.best)) if (typeof r.best[k] !== 'number' || !mapDef(k)) delete r.best[k];
  if (!r.v) { r.v = 2; // maps went from 4 levels to 40: an old level L is the last of the new tier L
    for (const k of Object.keys(r.best)) r.best[k] = r.best[k] * 10 + 9;
    r.clean = Object.fromEntries(Object.keys(r.clean).map(k => { const [m, L] = k.split(':'); return [`${m}:${+L * 10 + 9}`, true]; })); }
  return r; };
// best[map] is the highest level you've held there (0-based); clean['map:level'] marks one held with nothing through.
// A map after the first also needs the one before it fully held, and its unlock paid for once.
const prevMap = m => { const i = R().maps.findIndex(x => x.id === m.id); return i > 0 ? R().maps[i - 1] : null; };
export const prevHeld = (s, m) => { const p = prevMap(m); return !p || (ridgeOf(s).best[p.id] ?? -1) >= p.levels.length - 1; };
export const mapBought = (s, m) => !m.unlock || !!ridgeOf(s).bought?.[m.id] || (ridgeOf(s).best[m.id] ?? -1) >= 0;
export const canBuyMap = (s, m) => !mapBought(s, m) && (s.clears?.[m.levels[0].after] || 0) > 0 && prevHeld(s, m) && Object.entries(m.unlock).every(([k, n]) => (k === 'gold' ? s.gold : s.supplies?.[k] || 0) >= n);
export function buyMap(s, m) { if (!canBuyMap(s, m)) return false; pay(s, m.unlock); (ridgeOf(s).bought ||= {})[m.id] = true; return true; }
export const levelOpen = (s, m, L) => (s.clears?.[m.levels[L].after] || 0) > 0 && (L === 0 ? prevHeld(s, m) && mapBought(s, m) : (ridgeOf(s).best[m.id] ?? -1) >= L - 1);
// A level can ask for fewer towers or lives, or send goblins packed close.
export const limitOf = (m, L) => m.levels[L]?.limit ?? m.limit;
export const livesOf = (m, L) => m.levels[L]?.lives ?? R().lives;
export const mapOpen = (s, m) => levelOpen(s, m, 0);
// Why a level is shut, or null.
export function whyShut(s, m, L) {
  if (!((s.clears?.[m.levels[L].after] || 0) > 0)) return `after ${D.dungeons[m.levels[L].after]?.name || m.levels[L].after}${L === 0 && !prevHeld(s, m) ? ` and once all of ${prevMap(m).name} is held` : ''}`;
  if (L > 0 && (ridgeOf(s).best[m.id] ?? -1) < L - 1) return `hold level ${L} first`;
  if (L === 0 && !prevHeld(s, m)) return `once all of ${prevMap(m).name} is held`;
  if (L === 0 && !mapBought(s, m)) return 'once you pay to open it';
  return null;
}
// What a level pays: its supplies, split evenly, times its multiplier.
export const levelPay = (m, L, n) => { const lv = m.levels[L], each = Math.max(1, Math.round(n * (lv.payMult || 1) * (1 + 0.25 * (lv.tier ?? L) + 0.02 * (lv.step || 0))));
  return Object.fromEntries(lv.pays.map(k => [k, each])); };
function add(s, k, n) {
  if (k === 'gold') s.gold += n;
  else (s.supplies ||= {})[k] = (s.supplies[k] || 0) + n;
}
const pay = (s, cost) => { for (const [k, n] of Object.entries(cost)) add(s, k, -n); };
const give = (s, g) => { for (const [k, n] of Object.entries(g)) add(s, k, n); };
export const scale = (o, k) => Object.fromEntries(Object.entries(o).map(([r, n]) => [r, Math.max(1, Math.round(n * k))]));

// ---- your towers ----
export const owned = (s, t) => ridgeOf(s).towers.filter(c => c.type === t).length;
// The ridge gates its own progress: a tower or upgrade that needs a dungeon's supply only
// opens once you've reached the ridge levels that dungeon opens, on any map. So a player who
// comes to the ridge late still works up through the puzzles instead of buying past them.
export function gateOf(cost) {
  const order = Object.keys(D.dungeons); let best = -1;
  for (const k of Object.keys(cost || {})) { const dg = D.buildings.supplies[k]?.dungeon; if (dg) best = Math.max(best, order.indexOf(dg)); }
  const dg = order[best];
  return dg && R().maps.some(m => m.levels.some(l => l.after === dg)) ? dg : null;
}
export const reached = (s, dg) => R().maps.some(m => { const L = m.levels.findIndex(l => l.after === dg); return L >= 0 && levelOpen(s, m, L); });
export const gateOpen = (s, cost) => { const dg = gateOf(cost); return !dg || reached(s, dg); };
export const gateText = cost => { const dg = gateOf(cost); return dg ? `reach the ridge levels opened by ${D.dungeons[dg]?.name || dg}` : ''; };
// A tower type shows once you can get its supplies (any dungeon that drops one of them, cleared);
// you can buy it once the ridge gate above is open.
export const towerOpen = (s, t) => Object.keys(towerDef(t).cost).every(k => k === 'gold' || (s.supplies?.[k] || 0) > 0 || supplyCleared(s, k));
function supplyCleared(s, k) {
  const dg = D.buildings.supplies[k]?.dungeon;
  return dg ? (s.clears?.[dg] || 0) > 0 : (s.supplies?.[k] || 0) > 0;
}
export const buyCost = (s, t) => scale(towerDef(t).cost, R().costGrowth ** owned(s, t));
export function buyTower(s, t) {
  const c = buyCost(s, t);
  if (!canPay(s, c) || !gateOpen(s, c)) return false;
  pay(s, c); ridgeOf(s).towers.push({ type: t, lvl: 0 });
  return true;
}
export const upCost = c => towerDef(c.type).up[c.lvl] || null;
export function upgrade(s, i) {
  const c = ridgeOf(s).towers[i], cost = c && upCost(c);
  if (!cost || !canPay(s, cost) || !gateOpen(s, cost)) return false;
  pay(s, cost); c.lvl++;
  return true;
}
// Paths: each copy can take one of its kind's two paths, or none. Free to switch outside a fight.
export const towerPath = c => (towerDef(c.type).paths || []).find(p => p.id === c.path) || null;
export function setPath(s, i, id) { const c = ridgeOf(s).towers[i]; if (!c) return false; c.path = (towerDef(c.type).paths || []).some(p => p.id === id) ? id : null; return true; }
// A copy's numbers: the base, with each level it has bought laid over the top.
export function statsOf(c) {
  const d = towerDef(c.type), keys = ['range', 'dmg', 'every', 'slow', 'knock', 'poison', 'stun', 'aura', 'earn', 'boost'];
  const o = Object.fromEntries(keys.map(k => [k, d[k] || 0]));
  for (const k of ['splash', 'pierce', 'blast', 'reveal', 'air', 'double']) o[k] = !!d[k];
  o.chain = d.chain || 0;
  for (let i = 0; i < c.lvl; i++) { const L = d.levels[i];
    // Late levels just make a tower better at what it does, so an old favourite keeps up with newer kinds.
    if (L.power) { o.dmg *= L.power; o.poison *= L.power; o.aura *= 1.15; o.earn *= 1.15; o.boost && (o.boost += 0.05); o.slow && (o.slow = 1 - (1 - o.slow) / 1.15); o.stun && (o.stun += 0.5); o.knock && (o.knock += 0.5); }
    else Object.assign(o, L); }
  // A path: a trade laid over the levels (towerDef(t).paths).
  const P = towerPath(c);
  if (P) {
    for (const [k, v] of Object.entries(P.add || {})) o[k] = (o[k] || 0) + v;
    for (const [k, v] of Object.entries(P.mul || {})) o[k] = (o[k] || 0) * v;
    Object.assign(o, P.set || {});
    o.range = Math.max(c.type === 'toll' && !P.set?.slow ? 0 : 1, o.range); o.every = Math.max(1, o.every);
    o.slow = Math.min(0.9, Math.max(0, o.slow)); if (d.chain) o.chain = Math.max(1, o.chain);
  }
  for (const k of ['dmg', 'poison']) o[k] = Math.round(o[k] * 10) / 10;
  return o;
}

// ---- a map ----
// A map is drawn from its routes (corner to corner) and its pads. Each route is
// a track from an entrance to the barn; two routes can share their last stretch.
const tilesOf = route => { const out = [];
  for (let i = 0; i + 1 < route.length; i++) { let [x, y] = route[i]; const [tx, ty] = route[i + 1];
    while (x !== tx || y !== ty) { if (!out.length || out.at(-1)[0] !== x || out.at(-1)[1] !== y) out.push([x, y]); x += Math.sign(tx - x); y += Math.sign(ty - y); } }
  out.push(route.at(-1)); return out; };
const cache = new Map();
export function pathsOf(m) { if (!cache.has(m.id + ':p')) cache.set(m.id + ':p', m.routes.map(tilesOf)); return cache.get(m.id + ':p'); }
export function gridOf(m) {
  const k = m.id + ':g'; if (cache.has(k)) return cache.get(k);
  const [w, h] = m.size, g = Array.from({ length: h }, () => Array(w).fill('#'));
  for (const p of pathsOf(m)) for (const [x, y] of p) g[y][x] = '=';
  for (const [x, y] of m.tunnel || []) g[y][x] = 't';
  for (const p of pathsOf(m)) { g[p[0][1]][p[0][0]] = 'S'; g[p.at(-1)[1]][p.at(-1)[0]] = 'E'; }
  for (const [x, y] of m.pads) g[y][x] = 'o';
  const out = g.map(r => r.join('')); cache.set(k, out); return out;
}
const hidden = (m, t) => (m.tunnel || []).some(([x, y]) => x === t[0] && y === t[1]);

// A fight: plain data, moved on a tick at a time.
export function newFight(m, placed, s, L = 0) {
  const earn = s ? Object.values(placed).reduce((t, i) => t + (statsOf(ridgeOf(s).towers[i] || { type: 'archer', lvl: 0 }).earn || 0), 0) : 0;
  return { map: m.id, lvl: L, paths: pathsOf(m), next: 0, placed: { ...placed }, wave: 0, queue: [], gobs: [], lives: livesOf(m, L), leaks: 0, held: 0,
    tick: 0, cool: {}, shots: [], done: false, won: false, gap: 0, earn };
}
function waveQueue(m, L, w) { const q = []; for (const [k, n] of Object.entries(m.levels[L].waves[w])) for (let i = 0; i < n; i++) q.push(k);
  return q.sort((a, b) => R().goblins[a].speed - R().goblins[b].speed); }
const cheb = (a, b) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]));
const spawn = (m, L, k, pos = 0) => { const lv = m.levels[L], hp = Math.round(R().goblins[k].hp * lv.hp * (R().goblins[k].boss ? lv.bossHp ?? 1 : 1)); return { k, hp, max: hp, pos, psn: 0, pt: 0, stun: 0 }; };
export function step(s, f) {
  if (f.done) return f;
  const m = mapDef(f.map), G = R().goblins;
  f.tick++; f.shots = [];
  if (!f.queue.length && !f.gobs.length) {
    if (f.started) { f.held++; if (f.wave >= m.levels[f.lvl].waves.length) { f.done = true; f.won = f.lives > 0; return f; } }
    f.queue = waveQueue(m, f.lvl, f.wave++); f.started = true; f.gap = 0;
  }
  if (f.queue.length && f.gap-- <= 0) { const g = spawn(m, f.lvl, f.queue.shift()); g.pi = f.next++ % f.paths.length; f.gobs.push(g); f.gap = m.levels[f.lvl].gap ?? 1; }
  const endOf = g => f.paths[g.pi || 0].length - 1, tileOf = g => f.paths[g.pi || 0][Math.min(endOf(g), Math.floor(g.pos))];
  const towers = Object.entries(f.placed).map(([pad, i]) => { const c = ridgeOf(s).towers[i]; return c && { pad, type: c.type, at: pad.split(',').map(Number), st: statsOf(c) }; }).filter(Boolean);
  // Lanterns show up sneaks; banners lift the towers next to them.
  const lit = new Map();
  for (const t of towers) if (t.st.reveal) for (const g of f.gobs) if (cheb(t.at, tileOf(g)) <= t.st.range) lit.set(g, Math.max(lit.get(g) || 0, t.st.boost || 0));
  const lift = t => 1 + Math.max(0, ...towers.filter(b => b.st.aura && b !== t && cheb(b.at, t.at) <= b.st.range).map(b => b.st.aura));
  const seen = g => !hidden(m, tileOf(g)) && (!G[g.k].sneak || lit.has(g));
  const can = (g, t) => !G[g.k].only || G[g.k].only.includes(t.type); // a boss only some towers can hurt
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
    if (st.poison) for (const g of near) if (can(g, t)) { g.psn = Math.max(g.psn, st.poison); g.pt = 6; f.shots.push([t.at, tileOf(g)]); }
    if (st.stun) for (const g of near) if (!G[g.k].fly && !(g.calm > f.tick)) { g.stun = Math.max(g.stun, st.stun); g.calm = f.tick + st.stun + 4; } // a scared goblin shrugs off the next fright for a moment
    if (st.knock) { const g = lead.find(x => !G[x.k].fly && (x.kb || 0) < 3); if (g) { g.kb = (g.kb || 0) + 1; g.pos = Math.max(0, g.pos - st.knock); f.shots.push([t.at, tileOf(g)]); } } // each goblin can only be chased back three times
    if (!st.dmg) continue;
    const dmg = st.dmg * lift(t);
    let hit = st.splash ? near : lead.slice(0, st.double ? 2 : 1);
    if (st.chain) { const c = tileOf(hit[0]); hit = [hit[0], ...f.gobs.filter(g => g !== hit[0] && g.hp > 0 && seen(g) && cheb(c, tileOf(g)) <= 2).slice(0, st.chain - 1)]; }
    if (st.blast) { const c = tileOf(hit[0]); hit = f.gobs.filter(g => g.hp > 0 && !G[g.k].fly && cheb(c, tileOf(g)) <= 1); }
    for (const g of hit) { if (can(g, t)) hurt(g, dmg, st.pierce); f.shots.push([t.at, tileOf(g)]); }
  }
  // Stings, shamans, and goblins that burst into more goblins.
  for (const g of f.gobs) if (g.pt > 0 && g.hp > 0) { g.hp -= g.psn; g.pt--; }
  if (f.tick % 4 === 0) for (const sh of f.gobs) if (G[sh.k].heal && sh.hp > 0) for (const g of f.gobs) if (g.hp > 0 && Math.abs(g.pos - sh.pos) <= 1.5) g.hp = Math.min(g.max, g.hp + G[sh.k].heal);
  const born = [];
  for (const g of f.gobs) if (g.hp <= 0 && G[g.k].splits) for (const [k, n] of Object.entries(G[g.k].splits)) for (let i = 0; i < n; i++) born.push({ ...spawn(m, f.lvl, k, Math.max(0, g.pos - i * 0.3)), pi: g.pi });
  f.gobs = f.gobs.filter(g => g.hp > 0).concat(born);
  for (const g of f.gobs) { if (g.stun > 0) { g.stun--; continue; } g.pos += G[g.k].speed * 0.5 * (1 - (slow.get(g) || 0)); }
  for (const g of f.gobs) if (g.pos >= endOf(g)) { g.hp = 0; f.leaks++; (f.through ||= {})[g.k] = (f.through[g.k] || 0) + 1; f.lives -= G[g.k].lives || (g.k === 'chief' ? 3 : 1); }
  f.gobs = f.gobs.filter(g => g.hp > 0);
  if (f.lives <= 0) { f.lives = 0; f.done = true; f.won = false; }
  return f;
}
// Run a fight to its end without drawing it (for tests and the bot).
export function simulate(s, m, placed, L = 0, cap = 8000) { const f = newFight(m, placed, s, L); while (!f.done && f.tick < cap) step(s, f); return f; }

// What a finished fight earned: each wave held pays a share of the level's
// supplies, and the first time you hold a level (and hold it clean) pays a bonus.
export function settle(s, f) {
  const m = mapDef(f.map), L = f.lvl, P = R().pay, r = ridgeOf(s), lines = [], waves = m.levels[L].waves.length;
  const held = Math.min(f.held, waves), first = f.won && (r.best[m.id] ?? -1) < L, stale = !first && r.paidAt != null && (s.clock || 0) <= r.paidAt;
  // Holding a level for the first time always pays. Anything else pays once until you've cleared
  // another dungeon floor, or "Try again" on Sheep Lane would be a free Scrap tap.
  const got = held && !stale ? levelPay(m, L, P.perWave * held * (1 + (f.earn || 0))) : {};
  give(s, got); if (held && !first && !stale) r.paidAt = s.clock || 0;
  if (held && stale) lines.push('No supplies for that one. Goblins need time to restock, so clear a dungeon floor and it pays again.');
  if (f.won && (r.best[m.id] ?? -1) < L) { r.best[m.id] = L; const b = levelPay(m, L, P.bonusHeld); give(s, b); lines.push(`First hold of ${m.name} level ${L + 1}: ${thingsText(b)}.`); }
  if (f.won && !f.leaks && !r.clean[`${m.id}:${L}`]) { r.clean[`${m.id}:${L}`] = true; const b = levelPay(m, L, P.bonusClean); give(s, b); lines.push(`Not one through on level ${L + 1}: ${thingsText(b)}.`); }
  return { held, got, lines, best: r.best[m.id] ?? -1 };
}

// ---- the ridge watch: Tobin's Ridge horn gadget ----
export const watchOn = s => !!s.upgrades?.includes('choreridge') && s.chores?.choreridge !== false;
export const watchPays = (s, id) => { const m = mapDef(id), r = ridgeOf(s), b = r.best[id] ?? -1; return m && b >= 0 ? levelPay(m, b, R().pay.idle * (r.clean[`${id}:${b}`] ? 1.25 : 1)) : null; };
// n floors pass. Returns lines for the run summary.
export function ridgeTick(s, n) {
  const r = s.ridge; if (!watchOn(s) || !r?.watchMap || !n) return [];
  const per = watchPays(s, r.watchMap); if (!per) return [];
  r.prog = (r.prog || 0) + n; let times = 0;
  while (r.prog >= R().watch.every) { r.prog -= R().watch.every; times++; }
  if (!times) return [];
  const g = scale(per, times); give(s, g);
  return [`The ridge horn sounded: the lookout held ${mapDef(r.watchMap).name} for ${thingsText(g)}.`];
}
