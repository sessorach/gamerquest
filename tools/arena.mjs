// Can you win the Showground's acts, and does the trick matter? Ten kinds of build (tools/walls.mjs) have a go at each act
// at its own level, four ways:
//   stand   swings away like Auto and never looks at the floor
//   dodge   the same, but steps off anything marked
//   trick   knows what each act is about, and dodges
//   look    the same, thinking a few turns ahead: about what somebody paying attention manages
// An act's doing its job when standing there loses, dodging is touch and go, and the trick wins.
//
//   node tools/arena.mjs [acts, or 'all'] [tries]     BUILDS=grinder,blaster  LV=5 (levels over the act's)  HOW=stand,dodge,trick,look
//
// SET='arena.acts.chief.hp=4' tries numbers without editing data/. SHOW=1 prints one fight turn by turn.
import { BUILDS, character } from './walls.mjs';
import * as g from '../js/game.js';
import * as ar from '../js/arena.js';
import { D } from '../js/data.js';
import { autoChoice, autoStep, autoList } from '../js/auto.js';
const { G } = g, E = process.env;
const free = (x, y) => g.walkable(x, y) && !g.monAt(x, y) && !g.allyAt(x, y);
const at = (x, y) => y * G.run.map.w + x;

// ---- what each way of playing knows ----

// Tiles that are about to go off, for somebody who gets there in 'n' actions.
const hot = (x, y, n = 1) => G.run.warn.some(w => !w.line && w.t <= n && w.tiles.includes(at(x, y)));
const badSpot = (x, y) => G.run.warn.some(w => w.line ? g.clearShot(w.by, { x, y }) : w.tiles.includes(at(x, y)));
// The way out: the first step to the nearest good tile, and how far it is. 'like' scores the tiles that are equally near.
function wayOut(like = () => 0) {
  const r = G.run, prev = new Map([[at(r.p.x, r.p.y), null]]); let ring = [[r.p.x, r.p.y]], d = 0;
  while (ring.length && d < 5) {
    const good = ring.filter(([x, y]) => !badSpot(x, y));
    if (good.length) {
      const [x, y] = good.sort((a, b) => like(...b) - like(...a))[0]; let j = at(x, y), first = null;
      while (prev.get(j) != null) { first = j; j = prev.get(j); }
      return { d, step: first == null ? null : [first % r.map.w - r.p.x, Math.floor(first / r.map.w) - r.p.y] };
    }
    const next = []; d++;
    for (const [x, y] of ring) for (const [dx, dy] of g.DIRS) { const nx = x + dx, ny = y + dy; if (!free(nx, ny) || prev.has(at(nx, ny)) || hot(nx, ny, d)) continue; prev.set(at(nx, ny), at(x, y)); next.push([nx, ny]); }
    ring = next;
  }
  return null;
}
// What to go for, act by act: gives back what to leave alone. (Auto goes for whatever's nearest.)
const LEAVE = {
  heartrot: (r, b) => b.open ? r.monsters.filter(m => m !== b) : [b],
  abbot: (r, b) => b.pray || b.open || r.arena.fallen.length ? r.monsters.filter(m => m !== b) : [b],
  captain: (r, b) => b.open ? r.monsters.filter(m => m !== b) : [],
  fence: (r, b) => r.monsters.filter(m => m.role === 'hood'),
  forgemaster: (r, b) => b.open ? r.monsters.filter(m => m !== b) : [],
  miremother: (r, b) => b.open ? r.monsters.filter(m => m !== b) : [b],
  warden: (r, b) => b.open ? r.monsters.filter(m => m !== b) : [],
  whitestag: (r, b) => b.open ? r.monsters.filter(m => m !== b) : [],
  patron: (r, b) => LEAVE[r.arena.as]?.(r, b) || [],
};
// Where to be, act by act, when that matters more than swinging: a tile to walk to, or null. Knowing the trick means knowing this.
const ringTiles = () => { const g = G.run.map.ring, out = []; for (let y = g.y; y < g.y + g.h; y++) for (let x = g.x; x < g.x + g.w; x++) if (free(x, y) || (G.run.p.x === x && G.run.p.y === y)) out.push({ x, y }); return out; };
const nearest = (list, c) => list.sort((p, q) => g.cheb(p, c) - g.cheb(q, c))[0] || null;
const PLACE = {
  // Right next to it by the time it calls the lightning.
  warden(r, b) { return b.open || r.warn.length || g.cheb(r.p, b) <= 1 ? null : nearest(ringTiles().filter(t => g.cheb(t, b) === 1), r.p); },
  // With ice right behind you, seen from the stag.
  whitestag(r, b) {
    if (b.open || r.warn.length) return null;
    const ice = r.map.props.map(([x, y]) => ({ x, y })), far = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
    const ok = t => g.cheb(t, b) >= 2 && ice.some(i => g.cheb(i, t) === 1 && Math.abs(far(b, i) - far(b, t) - far(t, i)) < 0.12);
    return ok(r.p) ? r.p : nearest(ringTiles().filter(ok), r.p);
  },
  // Just past a glowing vent, with him on the far side of it.
  forgemaster(r, b) {
    const w = r.warn.filter(o => o.vent).sort((p, q) => p.t - q.t)[0]; if (!w || b.open) return null;
    const on = (x, y) => w.tiles.includes(at(x, y)), spots = ringTiles().filter(t => !on(t.x, t.y) && g.cheb(t, r.p) <= w.t && g.DIRS.some(([dx, dy]) => on(t.x + dx, t.y + dy)));
    // The tile he'd stop on: one step short of you, coming straight at you.
    const good = spots.filter(t => { const d = Math.max(1, g.cheb(t, b)), sx = t.x + Math.round((b.x - t.x) / d), sy = t.y + Math.round((b.y - t.y) / d); return on(sx, sy) && g.cheb(b, { x: sx, y: sy }) <= w.t; });
    return nearest(good, r.p);
  },
  // In the gap by the time the line gets to you.
  marshal(r) {
    const k = r.arena.ranks?.slice().sort((p, q) => Math.abs(p.y - r.p.y) - Math.abs(q.y - r.p.y)).find(k => (r.p.y - k.y) * k.dir > 0); if (!k) return null;
    const off = c => Math.min(Math.abs(c - k.gap), Math.abs(c - k.gap - 1)), left = Math.abs(r.p.y - k.y) - 1;
    if (off(r.p.x) < Math.max(1, left)) return null;
    return nearest(ringTiles().filter(t => off(t.x) === 0 && Math.abs(t.y - r.p.y) <= 1), r.p);
  },
};
let ids = [];
// Hit from where you are, or wait.
function stay() { const c = autoPlay(true); return c.step ? { wait: 1 } : c; }
function autoPlay(knows) {
  const r = G.run, b = r.arena.boss, leave = knows ? (LEAVE[r.arena.id]?.(r, b) || []) : [];
  if (leave.length < r.monsters.length) for (const m of leave) r.vis[at(m.x, m.y)] = 0;
  // The Keeper: never what he's ready for.
  const ready = knows && !b.open && b.ready, use = ready ? ids.filter(id => id !== ready) : ids;
  const c = autoChoice({ potHp: 'off' }, use, {}, false);
  g.updateFov();
  if (ready === 'attack' && (c.shot || (Array.isArray(c.step) && g.monAt(r.p.x + c.step[0], r.p.y + c.step[1]) === b))) return { wait: 1 };
  return c;
}
function choose(how) {
  const r = G.run;
  if (how === 'stand') return autoPlay(false);
  const b = r.arena.boss, knows = how !== 'dodge', due = r.warn.filter(w => w.line ? !w.blocked : w.tiles.includes(at(r.p.x, r.p.y)));
  if (due.length) {
    const t = Math.min(...due.map(w => w.t)), out = wayOut((x, y) => knows ? -g.cheb({ x, y }, b) : 0);
    if (out?.step && out.d >= t) return { step: out.step };
  }
  const to = knows && PLACE[r.arena.as || r.arena.id]?.(r, b);
  if (to && (to.x !== r.p.x || to.y !== r.p.y)) { const st = g.stepToward(r.p, (x, y) => x === to.x && y === to.y, (x, y) => !free(x, y) || hot(x, y)); if (st) return { step: [st[0] - r.p.x, st[1] - r.p.y] }; }
  const c = to ? stay() : autoPlay(knows);
  // Never walk onto something that's about to go off, or out from behind cover.
  if (Array.isArray(c.step)) { const x = r.p.x + c.step[0], y = r.p.y + c.step[1]; if (free(x, y) && (hot(x, y) || r.warn.some(w => w.line && w.blocked && g.clearShot(w.by, { x, y })))) return { wait: 1 }; }
  return c;
}
function act(c) {
  const r = G.run; let ok = false;
  if (c.wait) ok = g.wait(); else if (c.ability) ok = g.useAbility(c.ability, c.dir); else if (c.shot) ok = g.shootAt(c.shot);
  else if (Array.isArray(c.step)) ok = g.move(c.step[0], c.step[1]);
  if (!ok && !r.over) { const s = !c.step && autoStep(false); ok = Array.isArray(s) && g.move(s[0], s[1]); }
  if (!ok && !r.over) g.wait();
  r.fx = [];
}
// Thinking ahead: try everything you could do now on a copy, carry on for a while the way 'trick' would, and see how it looks.
const worth = () => { const r = G.run, b = r.arena.boss; return r.arena.won || (r.over && r.hp > 0) ? 300 + 100 * r.hp / G.stats.maxHp : r.over ? -300 - 100 * b.hp / b.def.hp : 100 * (1 - b.hp / b.def.hp) * 2.2 + 100 * r.hp / G.stats.maxHp + 12 * r.mana / Math.max(1, G.stats.maxMana) + (b.open ? 6 * b.open.turns : 0); };
function look(deep = 9, tries = 3) {
  const live = G.run, all = [{ wait: 1 }];
  for (const [dx, dy] of g.DIRS) { const x = live.p.x + dx, y = live.p.y + dy; if (g.monAt(x, y) || free(x, y)) all.push({ step: [dx, dy] }); }
  for (const a of g.barAbilities(G.save, G.stats)) {
    if (!a || a.locked || live.cds[a.id] > 0 || live.kcds[a.id] > 0 || live.mana < a.mana) continue;
    if (g.aimed(a)) for (const m of g.targetsFor(a)) all.push({ id: a.id, to: live.monsters.indexOf(m) });
    else if (g.needsDir(a)) for (const d of g.DIRS) { if (g.monAt(live.p.x + d[0], live.p.y + d[1])) all.push({ id: a.id, d }); }
    else all.push({ id: a.id });
  }
  for (const m of g.bowTargets()) all.push({ shot: live.monsters.indexOf(m) });
  let best = null, bestV = -Infinity;
  for (const o of [null, ...all]) {
    let v = 0;
    for (let k = 0; k < tries; k++) {
      G.run = structuredClone({ ...live, log: [], fx: [] }); G.run.sim = true;
      const r = G.run;
      const c = !o ? choose('trick') : o.id ? { ability: G.stats.abilities.find(a => a.id === o.id), dir: o.to != null ? r.monsters[o.to] : o.d } : o.shot != null ? { shot: r.monsters[o.shot] } : o;
      act(c); for (let n = 1; n < deep && !r.over; n++) act(choose('trick'));
      v += worth();
    }
    G.run = live;
    if (v > bestV) { bestV = v; best = o; }
  }
  if (!best) return choose('trick');
  return best.id ? { ability: G.stats.abilities.find(a => a.id === best.id), dir: best.to != null ? live.monsters[best.to] : best.d } : best.shot != null ? { shot: live.monsters[best.shot] } : best;
}

// ---- one fight ----

const picture = () => { const r = G.run, m = r.map, q = m.ring, rows = [];
  for (let y = q.y; y < q.y + q.h; y++) { let s = ''; for (let x = q.x; x < q.x + q.w; x++) { const mo = g.monAt(x, y), w = r.warn.filter(o => o.tiles.includes(at(x, y))).map(o => o.t).sort()[0];
    s += (r.p.x === x && r.p.y === y ? '@' : mo ? (mo.act ? 'B' : mo.def.name[0].toLowerCase()) : g.allyAt(x, y) ? '+' : m.t[at(x, y)] === 0 ? '#' : '.') + (w ? w : ' '); } rows.push(s); }
  return rows; };
export function fight(id, build, how, { over = 0, n = 0, tall = false, cap = 200, show = false } = {}) {
  const lvl = Math.min(100, ar.actLevel(id) + over), { s } = character(build, ar.actDef(id).dungeon, lvl, n);
  G.save = s; ar.startAct(id, { tall });
  const r = G.run, bar = g.barAbilities(s, G.stats).filter(Boolean), on = bar.map(x => x.id); ids = autoList(s, bar, G.stats.abilities).filter(x => on.includes(x));
  let turns = 0, low = 1; // low: the least Health you ever had, as a share
  for (; turns < cap && !r.over; turns++) {
    const c = how === 'look' ? look() : choose(how), was = r.log.length;
    if (show) console.log(picture().map((l, i) => l + (i === 0 ? `   turn ${turns + 1}  you ${r.hp}/${G.stats.maxHp} hp ${Math.floor(r.mana)} mp${r.ward ? ` guard ${r.ward}` : ''}` : i === 1 ? `   boss ${r.arena.boss.hp}/${r.arena.boss.def.hp}${r.arena.boss.open ? ` OPEN ${r.arena.boss.open.turns}` : ''}` : i === 2 ? `   ${r.arena.next?.text || ''}` : i === 4 ? `   > ${c.wait ? 'wait' : c.ability ? c.ability.name : c.shot ? 'shoot' : 'go ' + c.step}` : '')).join('\n'));
    act(c); low = Math.min(low, r.hp / G.stats.maxHp);
    if (show) { for (const l of r.log.slice(was)) console.log('      ' + l.msg); console.log(''); }
  }
  return { won: r.over && r.hp > 0, turns: r.arena.turns, low, boss: Math.max(0, r.arena.boss.hp) / r.arena.boss.def.hp, clean: r.arena.clean, cheers: r.arena.cheers };
}

if (process.argv[1]?.endsWith('tools/arena.mjs')) {
  const which = process.argv[2] && process.argv[2] !== 'all' ? process.argv[2].split(',') : ar.actIds(), tries = +(process.argv[3] || 20);
  const builds = (E.BUILDS || Object.keys(BUILDS).join()).split(','), hows = (E.HOW || 'stand,dodge,trick').split(','), over = +(E.LV || 0);
  if (E.SHOW) { for (const id of which) console.log(fight(id, builds[0], hows[0], { over, n: +(E.N || 0), show: true, tall: !!E.TALL })); process.exit(); }
  console.log(`${tries} tries each${over ? `, ${over} levels over` : ''}. Wins, and turns a win takes (or how much of the boss is left).`);
  console.log(' '.repeat(16) + builds.map(b => b.slice(0, 9).padStart(10)).join('') + '       all');
  for (const id of which) for (const how of hows) {
    const cells = []; let w = 0, t = 0, tw = 0, cl = 0, hp = 0;
    for (const b of builds) {
      const fs = Array.from({ length: tries }, (_, n) => fight(id, b, how, { over, n, tall: !!E.TALL })), won = fs.filter(f => f.won);
      w += won.length; t += fs.length; tw += won.reduce((x, f) => x + f.turns, 0); cl += won.filter(f => f.clean).length; hp += won.reduce((x, f) => x + f.low, 0);
      cells.push(`${Math.round(100 * won.length / tries)}% ${won.length ? Math.round(won.reduce((x, f) => x + f.turns, 0) / won.length) + 't' : Math.round(100 * fs.reduce((x, f) => x + f.boss, 0) / tries) + 'l'}`.padStart(10));
    }
    console.log(`${(id + ' ' + how).padEnd(16)}${cells.join('')}   ${Math.round(100 * w / t)}%${w ? `, ${Math.round(tw / w)}t, ${Math.round(100 * cl / w)}% clean, ${Math.round(100 * hp / w)}% Health at worst` : ''}`);
  }
}
