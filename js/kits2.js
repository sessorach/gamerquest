// The classes that came after the Guild Hall's first three (js/kits.js), starting with the Angler.
// js/game.js calls these where a turn, a hit or a new floor needs them. Words and numbers are in data/classes.json and data/talents.json.
// No DOM here. What they keep: on the run, biting and dragged (Angler); on a monster, hooked (On the Hook has paid for it) and landed (you've had a line in it).
import { G, DIRS, log, emit, shot, ring, cheb, walkable, monAt, allyAt, heal, gainMana, daze, root, wake, strike, sprung, stepTo, updateFov, shotLine, the, The } from './game.js';

const tal = () => G.stats.tal;
const at = (x, y) => y * G.run.map.w + x;
const taken = (x, y) => !walkable(x, y) || !!monAt(x, y) || !!allyAt(x, y) || (x === G.run.p.x && y === G.run.p.y);
const inView = m => G.run.vis[at(m.x, m.y)];

// ---- moving an enemy about ----

// Bosses stay where they are, and so does anyone with a part to play at the Showground.
export const budges = m => !m.def.boss && !m.act && !m.role;
function shift(m, x, y, from) { m.x = x; m.y = y; m.slides = true; G.run.fx.push({ slide: [from, [x, y]], who: m, ms: 160, t0: 0, beat: G.run.beat }); }
// Up to n tiles closer to you, round anyone in the way, until it's next to you. Returns how far it came.
export function drag(m, n = 99) {
  const r = G.run, from = [m.x, m.y], flat = t => (t.x - r.p.x) ** 2 + (t.y - r.p.y) ** 2; if (!budges(m)) return 0;
  let k = 0, here = { x: m.x, y: m.y };
  while (k < n && cheb(here, r.p) > 1) {
    const to = DIRS.map(([dx, dy]) => ({ x: here.x + dx, y: here.y + dy })).filter(t => !taken(t.x, t.y) && flat(t) < flat(here)).sort((a, b) => flat(a) - flat(b))[0];
    if (!to) break; here = to; k++;
  }
  wake(m); m.landed = true; if (!k) return 0;
  shift(m, here.x, here.y, from); r.dragged = (r.dragged || 0) + 1;
  if (tal().dragDaze) daze(m, 1);
  sprung(m); // a Snare Trap doesn't care how it got there
  if (r.monsters.includes(m) && cheb(m, r.p) <= 1) company(m, true);
  return k;
}
// Up to n tiles straight away from you. Returns how far it went, and who it ran into.
export function push(m, n) {
  const r = G.run, dx = Math.sign(m.x - r.p.x), dy = Math.sign(m.y - r.p.y), from = [m.x, m.y]; if (!budges(m)) return { k: 0 };
  let k = 0, x = m.x, y = m.y; while (k < n && !taken(x + dx, y + dy)) { x += dx; y += dy; k++; }
  const into = monAt(x + dx, y + dy); if (k) { shift(m, x, y, from); wake(m); sprung(m); }
  return { k, into: into === m ? null : into };
}

// ---- the Angler ----

const BLUE = '#5aa8d8';
// On the Hook, for somebody who's just turned up next to you.
function company(m, again = false) { if (!G.stats.hookMana || m.hooked && !again) return; m.hooked = true; gainMana(G.stats.hookMana, 'On the Hook'); }
// After everyone's moved: who's new, and whether there's a boss beside you.
export function onTheHook() {
  const r = G.run; if (!G.stats.hookMana || r.over) return;
  for (const m of r.monsters) if (m.awake && cheb(m, r.p) <= 1) { if (budges(m)) company(m); else gainMana(1, 'On the Hook'); }
}
// Cast: the hit first, then the line goes tight.
export function cast(a, target, fx) {
  const r = G.run, beside = cheb(target, r.p) <= 1; if (!fx.second) r.biting = false; shot('hook', r.p, target); strike(target, a.power, a.damage, fx); if (target.def.boss) r.bossHooked = true;
  if (r.over) return; r.beat++;
  if (r.monsters.includes(target)) {
    if (!budges(target)) reelIn(target);
    else if (!beside) { if (drag(target)) log(`You reel in ${the(target)}.`, 'good'); }
    else if (tal().throwBack) { const { k } = push(target, tal().throwBack); target.landed = true; if (k) { target.hooked = false; emit(target, 'too small', BLUE); log(`You throw ${the(target)} back.`, 'good'); } }
  }
  if (fx.second || !tal().twoLines || r.over) return;
  const more = r.monsters.filter(m => m !== target && inView(m) && cheb(m, r.p) <= a.range && line(m)).sort((m, n) => (cheb(m, r.p) > 1 ? 0 : 1) - (cheb(n, r.p) > 1 ? 0 : 1) || cheb(m, r.p) - cheb(n, r.p))[0];
  if (more) cast(a, more, { ...fx, second: true });
}
const line = m => shotLine(G.run.p.x, G.run.p.y, m.x, m.y).every(([x, y]) => walkable(x, y));
// Something that doesn't budge has you on the line, not the other way round.
function reelIn(m) {
  const r = G.run; m.landed = true; let went = false;
  for (const [x, y] of shotLine(r.p.x, r.p.y, m.x, m.y)) { if (cheb(r.p, m) <= 1 || taken(x, y)) break; stepTo(x, y); went = true; }
  if (went) { updateFov(); emit(null, 'reeled in', BLUE); log(`${The(m)} doesn't budge, so you go to it.`, 'good'); }
}
export function castNet(a, center, hits) {
  const r = G.run; shot('net', r.p, center); ring(center, a.radius, '#c8d8e0'); r.beat++;
  for (const m of [...hits].sort((m, n) => cheb(m, r.p) - cheb(n, r.p))) { if (tal().dragnet) drag(m, tal().dragnet); if (r.monsters.includes(m)) root(m, a.root); }
}
// Who Chum would bring closer.
export const hungry = () => G.run.monsters.filter(m => inView(m) && budges(m) && cheb(m, G.run.p) > 1);
export function chum(a) {
  const r = G.run, l = hungry().sort((m, n) => cheb(m, r.p) - cheb(n, r.p)); if (!l.length) { log("There's nobody out there to bring any closer."); return false; }
  ring(r.p, 3, BLUE); emit(null, 'chum', BLUE); let n = 0; for (const m of l) if (r.monsters.includes(m) && drag(m, a.chum)) n++;
  log(n === 1 ? 'One of them comes closer.' : `${n} of them come closer.`, 'good'); return true;
}
// Something you'd had a line in is dead (Fish Supper), or anything at all (They're Biting).
export function landed(m) {
  const r = G.run; if (tal().biteFree) r.biting = true;
  if (m.landed && tal().landedHeal) heal(Math.max(1, Math.round(G.stats.maxHp * tal().landedHeal)), true, 'Fish Supper');
}
// Who Auto would cast at: whoever's shooting at you first, then the nearest that isn't here yet.
export function castAt(a, targets) {
  const r = G.run, far = targets.filter(m => cheb(m, r.p) > 1), shy = far.filter(m => m.def.range && budges(m));
  return shy[0] || far.find(budges) || (r.hp > G.stats.maxHp * 0.4 && far[0]) || (tal().throwBack && targets.filter(m => budges(m) && m.hp > G.stats.maxHp * 0.1).sort((m, n) => n.hp - m.hp)[0]) || null;
}
