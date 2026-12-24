// The three classes the Guild Hall teaches after the Apothecary: the Cartographer's map, the Publican's tab and the Goose Herder's goose.
// js/game.js calls these where a turn, a hit or a new floor needs them. Words and numbers are in data/classes.json and data/talents.json.
// No DOM here. What they keep on the run: charted, finished, unmapped, terrain (Cartographer); tab, tabLeft, pot, wobble, lockin (Publican);
// goose, gooseT, gooseTurns, flock, and goosed on a monster (Goose Herder).
import { G, DIRS, log, emit, shot, lunge, ring, cheb, walkable, monAt, allyAt, itemAt, onFoot, heal, hurt, healAbility, gainMana, daze, wake, strike, did,
  avgWeapon, stepToward, floorLvl, pileGold, findGear, gainGold, the, The } from './game.js';
import { WALL, WATER } from './map.js';
import { armorCut } from './scale.js';
import { chance, pick, weighted } from './rng.js';
import { D, an } from './data.js';

const tal = () => G.stats.tal;
const at = (x, y) => y * G.run.map.w + x;
const taken = (x, y) => !walkable(x, y) || !!monAt(x, y) || !!allyAt(x, y) || (x === G.run.p.x && y === G.run.p.y);
const inView = m => G.run.vis[at(m.x, m.y)];

// ---- the Cartographer: mana for seeing places you haven't been ----

const TAN = '#d8c08a';
const MAPPED = 0.9; // how much of a floor you've got to see before it counts as mapped (some of it can be out of reach)
// How much of the floor's open ground is on your map, 0 to 1.
export function mapShare(r = G.run) {
  let all = 0, got = 0; const t = r.map.t;
  for (let i = 0; i < t.length; i++) if (t[i] !== WALL && t[i] !== WATER) { all++; if (r.seen[i]) got++; }
  return all ? got / all : 0;
}
// n tiles seen for the first time. Uncharted pays for every so many of them, and what's left over counts toward the next.
export function charted(n) {
  const r = G.run, st = G.stats; if (!(n > 0)) return;
  if (st.mapMana && st.mapTiles) {
    r.charted = (r.charted || 0) + n;
    const k = Math.floor(r.charted / st.mapTiles);
    if (k > 0) { r.charted -= k * st.mapTiles; gainMana(k * st.mapMana, G.run.using === 'survey' ? 'survey' : 'New ground'); if (tal().mapHeal) heal(Math.max(1, Math.round(k * st.maxHp * tal().mapHeal)), false, 'Fresh Air', true); }
  }
  if (tal().finishedMap && !r.finished && mapShare(r) >= 0.75) {
    r.finished = true; gainMana(st.maxMana, 'Finished Map'); emit(null, 'map finished', TAN);
    log("That's most of this floor on paper, and nothing on it can hide from you now.", 'good');
  }
}
// Leaving a floor by the stairs (or clearing the last one): was it mapped? The Guild Hall's teacher counts them, and so do two trials.
export function floorDone(last = false) {
  const s = G.save, r = G.run;
  if (mapShare(r) >= MAPPED) (s.lifetime ||= {}).mapped = (s.lifetime.mapped || 0) + 1; else if (!last) r.unmapped = true;
}
// Everything a Survey would add: open ground and the walls around it, within reach, that isn't on the map yet.
function unsurveyed(rad) {
  const r = G.run, m = r.map, out = [], open = (x, y) => x >= 0 && y >= 0 && x < m.w && y < m.h && m.t[y * m.w + x] !== WALL;
  for (let y = Math.max(0, r.p.y - rad); y <= Math.min(m.h - 1, r.p.y + rad); y++) for (let x = Math.max(0, r.p.x - rad); x <= Math.min(m.w - 1, r.p.x + rad); x++)
    if (!r.seen[at(x, y)] && (open(x, y) || DIRS.some(([dx, dy]) => open(x + dx, y + dy)))) out.push(at(x, y));
  return out;
}
// What a Survey would pay from here, for Auto.
export const surveyMana = a => G.stats.mapTiles ? Math.floor(((G.run.charted || 0) + unsurveyed(a.survey).length) / G.stats.mapTiles) * G.stats.mapMana : 0;
// Surveyed ground is marked 2 on the map, not 1: it's drawn and it can be walked over, but nobody's been to look, so Auto still goes.
export function survey(a) {
  const r = G.run, list = unsurveyed(a.survey), stairs = r.stairs && !r.seen[at(r.stairs.x, r.stairs.y)];
  if (!list.length) { log("There's nothing around here that isn't on your map."); return false; }
  for (const i of list) r.seen[i] = 2;
  ring(r.p, 4, TAN); emit(null, 'survey', TAN);
  log(`You sketch in ${list.length} tiles.${stairs && r.seen[at(r.stairs.x, r.stairs.y)] ? ' The stairs are among them.' : ''}`, 'good');
  charted(list.length);
  return true;
}
// Shortcut: the way to the farthest spot in that direction you could walk to over ground on your map, as a list of tiles.
export function route(a, [dx, dy]) {
  const r = G.run, start = at(r.p.x, r.p.y), prev = new Map([[start, -1]]), len = Math.hypot(dx, dy); let front = [[r.p.x, r.p.y]], best = null;
  for (let step = 1; step <= a.range && front.length; step++) {
    const next = [];
    for (const [x, y] of front) for (const [ex, ey] of DIRS) {
      const nx = x + ex, ny = y + ey, i = at(nx, ny);
      if (!walkable(nx, ny) || prev.has(i) || !r.seen[i]) continue;
      const m = monAt(nx, ny); if (m && inView(m)) continue; // round anything you can see
      prev.set(i, at(x, y)); next.push([nx, ny]);
      if (m || allyAt(nx, ny)) continue;
      const vx = nx - r.p.x, vy = ny - r.p.y, on = (vx * dx + vy * dy) / len, off = Math.abs(vx * dy - vy * dx) / len, score = on - 0.6 * off - step / 100;
      if (on > off && (!best || score > best.score)) best = { i, score };
    }
    front = next;
  }
  if (!best) return [];
  const out = []; for (let i = best.i; i !== start; i = prev.get(i)) out.unshift([i % r.map.w, Math.floor(i / r.map.w)]);
  return out;
}
// X Marks the Spot: something buried, somewhere you can get to that isn't right by you.
export function bury(a) {
  const r = G.run, m = r.map, far = [], seen = new Uint8Array(m.w * m.h); let front = [[r.p.x, r.p.y]]; seen[at(r.p.x, r.p.y)] = 1;
  for (let step = 1; front.length; step++) {
    const next = [];
    for (const [x, y] of front) for (const [dx, dy] of DIRS) { const nx = x + dx, ny = y + dy; if (!walkable(nx, ny) || seen[at(nx, ny)]) continue; seen[at(nx, ny)] = 1; next.push([nx, ny]);
      if (step >= 6 && step <= 40 && !itemAt(nx, ny) && ![r.stairs, r.portal, r.shrine, r.altar, r.chest].some(o => o && o.x === nx && o.y === ny)) far.push([nx, ny]); }
    front = next;
  }
  if (!far.length) { log("There's nowhere on this floor to bury anything."); return false; }
  const [x, y] = pick(far); r.items.push({ x, y, dig: { ...a.dig } }); r.seen[at(x, y)] ||= 2;
  emit(null, 'x marks the spot', TAN); log("Something's buried on this floor, and now it's on your map.", 'good');
  return true;
}
export function digUp({ dig }) {
  const r = G.run, g = gainGold(pileGold() * dig.piles); gainMana(Math.round(G.stats.maxMana * dig.mana / 100), 'xmarks');
  const gear = chance(dig.gear * (r.dungeon.thin ?? 1)) ? findGear(floorLvl()) : null;
  if (gear) { r.bag.push(gear); emit(null, gear.name, D.gear.rarity[gear.rarity].color); }
  ring(r.p, 1, '#e8c440'); log(`You dig up ${g} gold${gear ? ` and ${gear.name} (${gear.rarity})` : ''}.`, 'loot');
}

// ---- the Publican: put it on the tab ----

const ALE = '#e0a860';
// What's still to come out of your Health.
export const tabOwed = (r = G.run) => Math.round((r.tab || []).reduce((n, x) => n + x.n * x.t, r.tabLeft || 0));
// A hit that got past your Guard: part of it goes on the tab (all of it during a Lock-in). Returns what you take now.
export function onTheTab(dmg, who) {
  const r = G.run, share = r.lockin ? 1 : G.stats.tab, p = share ? Math.floor(dmg * share) : 0; if (p < 1) return dmg;
  const t = 5 + (tal().tabTurns || 0); (r.tab ||= []).push({ n: p / t, t, who });
  return dmg - p;
}
// Your turn's share of it. It never takes your last Health.
export function payTab() {
  const r = G.run; if (!r.tab?.length || r.lockin || r.over || r.hp <= 0) return;
  const due = r.tab.map(x => [x.who, x.n]), all = due.reduce((s, [, k]) => s + k, 0) || 1;
  let n = r.tabLeft || 0; for (const [, k] of due) n += k; for (const x of r.tab) x.t--;
  r.tab = r.tab.filter(x => x.t > 0); r.tabLeft = r.tab.length ? n % 1 : 0; n = r.tab.length ? Math.floor(n) : Math.round(n);
  const paid = Math.min(n, r.hp - 1); if (!(paid > 0)) return;
  r.hp -= paid; did('stopped', paid, 'You'); emit(null, `-${paid} tab`, ALE);
  for (const [who, k] of due) did('hurt', paid * k / all, who || 'Your tab'); // the end card says who hit you, not when you paid for it
  if (r.hp < G.stats.maxHp / 2) r.lowHp = true; r.minHp = Math.min(r.minHp ?? r.hp, r.hp);
}
// Knock a share off the tab. Returns how much that was.
export function easeTab(share, who) {
  const r = G.run, owed = tabOwed(r); if (!owed) return 0;
  if (share >= 1) { r.tab = []; r.tabLeft = 0; } else for (const x of r.tab) x.n *= 1 - share;
  const n = Math.round(owed * share); did('stopped', n, who); return n;
}
export function settleUp(a, fx) {
  const r = G.run, owed = tabOwed(r); if (owed < 1) { log("There's nothing on the tab."); return false; }
  easeTab(1, a.id); ring(r.p, 1, ALE); emit(null, 'settled', ALE);
  for (const m of r.monsters.filter(m => cheb(m, r.p) <= 1)) strike(m, 0, [owed * 2, owed * 2], fx);
  return true;
}
// A Round's for everyone.
export function healAll(n) { for (const al of onFoot()) { const was = al.hp; al.hp = Math.min(al.max, al.hp + Math.round(n)); if (al.hp > was) emit(al, `+${al.hp - was}`, '#7ee07a'); } }
export const potHeal = (p, max, st = G.stats) => Math.max(1, Math.round(max * p.pct / 100 + st.spellAll / 8));
export function putPot(a) { const r = G.run; r.pot = { ...a.pot, x: r.p.x, y: r.p.y }; ring(r.p, a.pot.radius, ALE); }
export function potTurn() {
  const r = G.run, p = r.pot; if (!p || r.over) return;
  const near = o => cheb(o, p) <= p.radius, n = potHeal(p, G.stats.maxHp);
  if (near(r.p) && r.hp > 0) healAbility(n, 'stewpot');
  for (const al of onFoot()) if (near(al)) al.hp = Math.min(al.max, al.hp + potHeal(p, al.max));
  if (tal().scald) for (const m of [...r.monsters]) if (near(m)) hurt(m, n, ALE, 'stewpot');
  if (--p.turns <= 0) r.pot = null;
}
// The capstone: with nobody left in sight, nobody remembers what you owed.
export function forgetTab() { const r = G.run; if (tal().badDebt && r.tab?.length && !r.over && !r.monsters.some(inView)) { easeTab(1, 'Bad Debt'); emit(null, 'tab forgotten', ALE); } }

// ---- the Goose Herder ----

const GOOSE = '#f4f0e0';
// Bosses don't care, and nor does anyone with a part to play at the Showground.
export const minds = m => !m.def.boss && !m.act && !m.role && m.hp > 0;
export function setOn(m, turns) { m.goosed = Math.max(m.goosed || 0, turns); wake(m); emit(m, 'honk', GOOSE); }
export const nipDamage = (st = G.stats) => Math.max(1, Math.round((0.1 + (st.tal?.nip || 0)) * (1 + (st.tal?.nipMore || 0)) * Math.max(avgWeapon(st), st.spellAll)));
const beside = m => DIRS.map(([dx, dy]) => ({ x: m.x + dx, y: m.y + dy })).filter(t => !taken(t.x, t.y)).sort((a, b) => cheb(a, G.run.p) - cheb(b, G.run.p))[0];
function goTo(m) { const g = G.run.goose, t = beside(m); if (g && t) { g.x = t.x; g.y = t.y; } return g; }
const nearest = d => { const r = G.run; return r.monsters.filter(m => m.awake && inView(m) && cheb(m, r.p) <= d).sort((a, b) => cheb(a, r.p) - cheb(b, r.p)); };
// The goose's turn, just before the monsters'. Whatever it's having a go at misses its own.
export function gooseTurn() {
  const r = G.run; for (const m of r.monsters) if (m.goosed > 0) m.goosed--;
  if (!G.stats.goose || r.over) { r.goose = null; return; }
  if (r.arena?.hoods?.pick) return; // like the summons, it leaves the three hoods to you
  const g = r.goose ||= { ...r.p }; g.on = false;
  if (g.bread && --g.bread.turns <= 0) g.bread = null;
  const go = m => { g.on = true; goTo(m); r.beat++; lunge(g, m); setOn(m, 1); hurt(m, nipDamage(), GOOSE, 'Goose'); };
  if (r.flock) for (const m of nearest(5).filter(m => minds(m) && !(m.goosed > 0)).slice(0, r.flock.count)) setOn(m, 1);
  r.gooseT = (r.gooseT || 0) + 1;
  if (r.gooseT >= G.stats.goose) { const l = nearest(3 + (tal().gooseReach || 0)).filter(m => minds(m) && !(m.goosed > 0)).slice(0, tal().gooseTwo ? 2 : 1); if (l.length) { r.gooseT = 0; l.forEach(go); } }
  // No Respect: once a floor, the boss as well.
  const big = tal().gooseBoss && !r.once?.gooseboss && nearest(3).find(m => m.def.boss && !m.act);
  if (big) { (r.once ||= {}).gooseboss = 1; go(big); if (big.hp > 0) big.goosed = tal().gooseBoss; log(`Your goose has no idea who ${the(big)} is, and doesn't care.`, 'good'); }
}
// An enemy that's busy with the goose, on its turn. It swings at the goose, or walks to where the bread is.
export function goosedTurn(m) {
  const r = G.run, g = r.goose, b = g?.bread, d = cheb(m, r.p);
  r.gooseTurns = (r.gooseTurns || 0) + 1;
  if (d <= 1 || (m.def.range && d <= m.def.range && inView(m))) did('stopped', Math.max(1, (m.def.damage[0] + m.def.damage[1]) / 2 * (1 - armorCut(G.stats.armor, m.def.lvl))), 'Goose');
  if (m.root > 0) { m.root--; return false; }
  if (b && cheb(m, b) > 1) {
    const free = (x, y) => !taken(x, y), to = stepToward(m, (x, y) => Math.max(Math.abs(x - b.x), Math.abs(y - b.y)) <= 1 && free(x, y), (x, y) => !free(x, y));
    if (to) { [m.x, m.y] = to; return true; }
  }
  if (g && cheb(m, g) <= 1 && cheb(m, g) > 0) lunge(m, g);
  return false;
}
// Where it stands once everyone's moved: by the bread, by whatever it's busy with, or a step behind you.
export function gooseFollow() {
  const r = G.run, g = r.goose; if (!g) return;
  const ok = t => t && cheb(t, r.p) === 1 && !taken(t.x, t.y);
  if (g.bread) { const m = monAt(g.bread.x, g.bread.y), t = m ? beside(m) : g.bread; if (t) { g.x = t.x; g.y = t.y; } return; }
  if (g.on && !taken(g.x, g.y)) return;
  if (ok(g) && !(r.trail && cheb(r.trail, r.p) === 1 && cheb(g, r.trail) > 0 && r.moved)) return;
  const t = ok(r.trail) ? r.trail : DIRS.map(([dx, dy]) => ({ x: r.p.x + dx, y: r.p.y + dy })).find(ok) || r.p; g.x = t.x; g.y = t.y;
}
export function honk(a) {
  const r = G.run, l = r.monsters.filter(m => inView(m) && cheb(m, r.p) <= a.radius && minds(m));
  if (!l.length) { log('Nothing close by that cares about a goose.'); return false; }
  log('HONK.', 'good'); ring(r.p, a.radius, GOOSE); for (const m of l) setOn(m, a.goosed + 1); // one more, since it comes off before their turn
  return true;
}
export function throwBread(a, target, hits) {
  const r = G.run, l = hits.filter(minds); if (!l.length) { log("Nobody over there's interested in bread."); return false; }
  shot('bread', r.p, target); ring(target, a.radius, '#d8b070');
  if (r.goose) r.goose.bread = { x: target.x, y: target.y, turns: a.bread + 1 };
  for (const m of l) setOn(m, a.bread + 1);
  log(`The goose goes for the bread, and ${l.length === 1 ? `${the(l[0])} goes` : `${l.length} of them go`} for the goose.`, 'good');
  return true;
}
export function thrownAt(m) {
  const r = G.run, g = goTo(m); if (g) { g.on = true; g.bread = null; } if (m.def.boss) r.bossThrown = true;
  if (tal().splash) for (const o of r.monsters.filter(o => o !== m && cheb(o, m) <= 1)) daze(o, 1);
}
// Shiny Things: every other floor it's found something.
export function gooseFinds() {
  const r = G.run; if (!tal().shiny || r.floor % 2 === 0) return;
  const t = DIRS.map(([dx, dy]) => ({ x: r.p.x + dx, y: r.p.y + dy })).find(t => !taken(t.x, t.y) && !itemAt(t.x, t.y)); if (!t) return;
  const id = chance(0.25 * (r.dungeon.potionRate ?? 1)) ? weighted({ health: 1, mana: 1 }) : null;
  r.items.push(id ? { ...t, id } : { ...t, gold: Math.round(pileGold() * 1.5) });
  log(`Your goose has found something. ${id ? `It's ${an(D.items.consumables[id].name)}. ` : ''}It won't say where.`, 'good');
}
// Pinch.
export function pinch(m, a) { m.weak = { ...a.weaken, who: a.id }; wake(m); const g = goTo(m); if (g) g.on = true; emit(m, 'pinched', GOOSE); log(`Your goose has got hold of ${the(m)}. ${The(m)} does half damage until it lets go.`, 'good'); }
