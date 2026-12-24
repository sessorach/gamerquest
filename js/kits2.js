// The classes that came after the Guild Hall's first three (js/kits.js): the Angler, the Gambler, the Hexbow, the Mason and the Fieldhand.
// js/game.js calls these where a turn, a hit or a new floor needs them. Words and numbers are in data/classes.json and data/talents.json.
// No DOM here. An ability marked 'kit' in the data has its rules in KIT at the bottom, along with when Auto wants it.
// What they keep: on the run, biting and dragged (Angler), house, luck, streak, lucky and lost (Gambler), twin and jumps (Hexbow), buttress, keystone
// and soaks (Mason), zones, scareT and strawHits (Fieldhand); on a monster, hooked (On the Hook has paid for it), landed (you've had a line in it) and mucky.
import { G, DIRS, log, emit, shot, ring, beam, lunge, cheb, walkable, monAt, allyAt, heal, gainMana, daze, root, wake, strike, hurt, sprung, stepTo, updateFov, shotLine, the, The, avgWeapon, pileGuard, guardCap, guardOf, newAlly } from './game.js';
import { KIT3 } from './kits3.js';
import { rnd } from './rng.js';

const tal = () => G.stats.tal;
const at = (x, y) => y * G.run.map.w + x;
const taken = (x, y) => !walkable(x, y) || !!monAt(x, y) || !!allyAt(x, y) || (x === G.run.p.x && y === G.run.p.y);
const inView = m => G.run.vis[at(m.x, m.y)];

// ---- moving an enemy about ----

// Bosses stay where they are, and so does anyone with a part to play at the Showground.
export const budges = m => !m.def.boss && !m.act && !m.role;
function shift(m, x, y, from) { m.x = x; m.y = y; m.slides = true; G.run.fx.push({ slide: [from, [x, y]], who: m, ms: 120 + 40 * cheb({ x: from[0], y: from[1] }, m), t0: 0, beat: G.run.beat }); }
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
  for (const m of r.monsters) if (m.awake && cheb(m, r.p) <= 1) { if (budges(m)) company(m); else gainMana(2, 'On the Hook'); }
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

// ---- shared by the classes below ----

const avg = () => avgWeapon(G.stats);
// Weapon damage or spell power, whichever's bigger, for things that aren't a hit of yours (brambles, scarecrows).
export const force = () => Math.max(1, Math.round(Math.max(avg(), G.stats.spellAll)));
const big = m => m.def.boss || m.def.elite;
const near = d => G.run.monsters.filter(m => inView(m) && cheb(m, G.run.p) <= d);
const seen = () => G.run.monsters.filter(inView);
const again = (o, cd) => Object.assign({}, o, { turns: o.turns + 1 });

// Nothing to pay: a hook with a bite on it, one on the house, or a Hot Streak.
export const free = a => (a.mana > 0 || a.coins > 0) && !!((a.hook && G.run.biting) || G.run.house || G.run.streak);
// After every attack (no ability) and every ability. 'gratis' is whether free() paid for it.
export function acted(a, gratis) {
  const r = G.run; if (!G.stats.house || r.over) return;
  if (gratis) {
    if (!r.streak) r.house = false; r.onHouse = (r.onHouse || 0) + 1; if (r.did) r.did.house = (r.did.house || 0) + 1;
    if (tal().sideBet) heal(Math.max(1, Math.round(G.stats.maxHp * tal().sideBet)), true, 'Side Bet');
  }
  if (!r.luck?.length) { r.luck = Array.from({ length: G.stats.house }, (_, i) => i === 0); if (!r.arena?.lesson) r.luck.sort(() => rnd() - 0.5); }
  if (r.luck.pop() && !r.house) { r.house = true; emit(null, 'on the house', '#e06a8a'); }
}

// ---- what a hit is worth ----

// The Hexbow: weapon damage or spell power, whichever's bigger, and some of the other. An off hand's just a weapon.
export function mixed(weapon, off) {
  const s = G.stats.spellAll, h = G.stats.hexbow; if (!h || off) return null;
  return { d: Math.max(weapon, s) + Math.round(h * Math.min(weapon, s)), spell: s > weapon };
}
// What the newer classes add to a hit, as a share of it: Fish in a Barrel, Roll the Bones.
export const harder = m => (tal().barrel && near(1).length >= 3 ? tal().barrel : 0) + (G.run.lucky ? 0.25 : 0) + (m.mucky ? 0.15 : 0);
export function lucky7() { const r = G.run; if (!tal().lucky7) return 1; r.sevens = (r.sevens || 0) + 1; if (r.sevens % tal().lucky7) return 1; emit(null, 'lucky seven', '#e06a8a'); return 3; }
// A critical hit landed: On a Roll, and Stray Sparks.
export function critted(m, fx) {
  const r = G.run;
  if (tal().critCd && r.rollT !== r.turn) { r.rollT = r.turn; for (const k in r.cds) if (r.cds[k] > 0) r.cds[k] -= tal().critCd; }
  if (tal().critJump && !fx.jumped) r.stray = m; // it goes once the hit's done
}
export function stray(m, power, fixed, fx) {
  const r = G.run; if (r.stray !== m) return; r.stray = null;
  const o = r.monsters.filter(o => o !== m && inView(o) && cheb(o, m) <= 3).sort((a, b) => cheb(a, m) - cheb(b, m))[0];
  if (o) hop(m, o, power, fixed, { ...fx, mult: (fx.mult || 1) * tal().critJump });
}
function hop(from, to, power, fixed, fx) { const r = G.run; r.beat++; beam(from, to, '#b58af0'); r.jumps = (r.jumps || 0) + 1; strike(to, power, fixed, { ...fx, jumped: true }); }
// A shot that goes on to somebody else, or with Boomerang, back again.
export function bounce(a, target, fx) {
  const r = G.run, hit = [target]; let at0 = { x: target.x, y: target.y }, last = target, k = a.jumpPct;
  for (let i = 0; i < a.jump && !r.over; i++) {
    const can = r.monsters.filter(o => o !== last && inView(o) && cheb(o, at0) <= a.jumpRange), fresh = can.filter(o => !hit.includes(o)).sort((x, y) => cheb(x, at0) - cheb(y, at0))[0];
    const to = fresh || (a.id === 'ricochet' && tal().boomerang ? can[0] || (r.monsters.includes(last) ? last : null) : null); if (!to) break;
    hop(at0, to, a.power, a.damage, { ...fx, mult: (fx.mult || 1) * k }); hit.push(to); last = to; at0 = { x: to.x, y: to.y }; if (a.jump > 2) k *= a.jumpPct;
  }
}

// ---- when something hits you ----

export function misses(m, noun) {
  const r = G.run; if (!tal().sixth) return false;
  r.sixth = (r.sixth || 0) + 1; if (r.sixth % tal().sixth) return false;
  emit(null, 'missed', '#e06a8a'); log(`${The(m)}'s ${noun} misses. The house always wins.`, 'good'); return true;
}
// Your Guard took some of it. Returns how much Guard that costs.
export function soaked(m, soak, shot) {
  const r = G.run, cost = soak; r.soaks = (r.soaks || 0) + 1;
  if (tal().rough && !shot) r.roughed = [m, Math.round(soak * tal().rough)]; // paid once the hit's over
  if (tal().masonry && cost >= r.ward && !(r.turn - (r.fellT ?? -99) < 8)) {
    r.fellT = r.turn; const l = near(1); if (l.length) { ring(r.p, 1, '#c8906a'); log('Your wall comes down on them.', 'good'); for (const o of l) daze(o, tal().masonry); }
  }
  return cost;
}
export function afterHit() { const r = G.run, o = r.roughed; if (!o) return; r.roughed = null; if (o[1] > 0 && r.monsters.includes(o[0]) && !r.over) hurt(o[0], o[1], '#c8906a', 'Rough Edges'); }
// A hit that would have finished you: Load-bearing, then Never Fold's coin.
export function saved() {
  const r = G.run, once = (r.once ||= {});
  if (tal().loadBearing && !once.bearing) { once.bearing = 1; r.hp = 1; r.ward = Math.max(r.ward, guardCap()); log("That should have finished you, but the wall's holding.", 'big'); emit(null, 'load-bearing', '#c8906a'); return; }
  if (tal().neverFold && !once.fold) { once.fold = 1;
    if (rnd() < 0.5) { r.hp = Math.max(1, Math.round(G.stats.maxHp / 2)); log("Heads. You're still in.", 'big'); emit(null, 'heads', '#e0a83a'); }
    else { log('Tails.', 'bad'); emit(null, 'tails', '#c8c0b0'); } }
}

// ---- each turn, and each floor ----

const TIMERS = ['lucky', 'streak', 'twin', 'keystone'];
// After what you did and before they do anything.
export function myTurn() {
  const r = G.run; if (r.over) return;
  if (G.stats.brickwork && !r.moved && seen().length) pileGuard(G.stats.maxHp * G.stats.brickwork, true);
  strawTurn();
}
// After they've had their go.
export function turnDone() {
  const r = G.run; if (r.over) return; onTheHook();
  if (tal().snug && r.ward > 0) heal(Math.max(1, Math.round(G.stats.maxHp * tal().snug)), false, 'Snug', true);
  if (r.zones) {
    for (const z of r.zones) if (tal().nettles && z.kind === 'bramble') for (const m of [...r.monsters]) if (inZone(z, m)) hurt(m, Math.max(1, Math.round(force() * tal().nettles)), '#8aa84a', 'Nettles');
    r.zones = r.zones.filter(z => --z.turns > 0);
  }
  for (const m of r.monsters) if (m.mucky && --m.mucky <= 0) m.mucky = null;
  for (const k of TIMERS) if (r[k] && --r[k].turns <= 0) r[k] = null;
  if (r.lost) r.lost = r.lost.filter(l => r.turn - l[0] < 8);
}
export function newFloor() {
  const r = G.run; r.zones = []; r.scareT = 0;
  if (tal().foundations) r.ward = Math.max(r.ward, guardOf(G.stats.maxHp * tal().foundations));
}
export const lostHealth = n => { const r = G.run; (r.lost ||= []).push([r.turn || 0, n]); };

// ---- the Gambler ----

const BONES = [
  [() => !G.run.lucky && seen().length, () => { G.run.lucky = { turns: 9 }; return 'You hit 25% harder for a while.'; }],
  [() => G.run.hp < G.stats.maxHp * 0.95, () => { heal(Math.round(G.stats.maxHp * 0.15), true, 'bones'); return 'You feel better.'; }],
  [() => G.run.ward < G.stats.maxHp * 0.15, () => { G.run.ward = Math.max(G.run.ward, guardOf(G.stats.maxHp * 0.2)); emit(null, `guard ${G.run.ward}`, '#bfe0ff'); return 'Guard goes up.'; }],
  [() => near(1).length > 0, () => { for (const m of near(1)) daze(m, 2); return 'Everyone next to you is seeing double.'; }],
  [() => Object.values(G.run.cds).some(n => n > 1), () => { for (const k in G.run.cds) if (k !== 'bones') G.run.cds[k] = Math.max(0, G.run.cds[k] - 3); return 'Everything comes back sooner.'; }],
  [() => G.run.mana < G.stats.maxMana - 4, () => { gainMana(8, 'bones'); return 'That was worth 8 mana.'; }],
];
function roll() {
  // It never lands on something that wouldn't do anything, unless they all wouldn't. It's a kind sort of die.
  const all = BONES.map((b, i) => i), left = all.filter(i => BONES[i][0]()), n = tal().twoDice ? 2 : 1;
  for (let k = 0; k < n; k++) { const from = left.length ? left : all, i = from[Math.floor(rnd() * from.length)]; left.splice(left.indexOf(i), left.includes(i) ? 1 : 0); emit(null, `${i + 1}`, '#e06a8a'); log(`You roll a ${i + 1}. ${BONES[i][1]()}`, 'good'); }
  return true;
}
const lately = a => (G.run.lost || []).filter(l => (G.run.turn || 0) - l[0] < a.window).reduce((n, l) => n + l[1], 0);
const owedBack = a => Math.round(lately(a) * a.backPct / 100);

// ---- the Fieldhand ----

const inZone = (z, m) => cheb(z, m) <= z.radius;
export function plant(x, y, radius, turns, snag) {
  const r = G.run, z = { kind: 'bramble', x, y, radius, turns: turns + 1, snag, had: [] }; (r.zones ||= []).push(z); while (r.zones.filter(o => o.kind === 'bramble').length > 6) r.zones.splice(r.zones.findIndex(o => o.kind === 'bramble'), 1);
  ring({ x, y }, radius, '#8aa84a'); for (const m of [...r.monsters]) tread(m); return z;
}
// Something's stepped somewhere (or had brambles come up under it). Each patch only gets hold of it once.
export function tread(m) {
  const r = G.run; let caught = false; m.zid ||= ++r.zids || (r.zids = 1);
  for (const z of r.zones || []) if (z.kind === 'bramble' && inZone(z, m) && !z.had.includes(m.zid)) { z.had.push(m.zid); root(m, z.snag); caught = true; }
  return caught;
}
const strawmen = () => (G.run.allies || []).filter(al => al.id === 'scarecrow');
function putUp(n) {
  const r = G.run, spots = DIRS.map(([dx, dy]) => ({ x: r.p.x + dx, y: r.p.y + dy })).filter(t => !taken(t.x, t.y)), foes = seen(), hp = Math.max(1, Math.round(G.stats.maxHp * G.stats.scare)); let k = 0;
  // Between you and them, so they get to it first.
  spots.sort((a, b) => Math.min(...foes.map(m => cheb(a, m))) - Math.min(...foes.map(m => cheb(b, m))));
  for (const t of spots.slice(0, n)) { newAlly({ id: 'scarecrow', name: 'Scarecrow', from: 'scarecrow', x: t.x, y: t.y, hp, max: hp, dmg: [0, 0], armor: 0, turns: 30, still: true, pull: 4 }); k++; }
  if (k) { r.strawUp = (r.strawUp || 0) + k; emit(null, 'scarecrow', '#d8b860'); for (const m of r.monsters) for (const al of strawmen()) if (cheb(m, al) <= 4) m.taunt = al.uid; }
  return k;
}
function strawTurn() {
  const r = G.run; if (!G.stats.scare || !(G.stats.scareEvery > 0)) return;
  if (r.scareT > 0) r.scareT--;
  if (!(r.scareT > 0) && near(5).length && putUp(tal().twoStraw ? 2 : 1)) r.scareT = G.stats.scareEvery;
}
// Something's hit one of your summons.
export function allyHitBy(m, al, gone) {
  const r = G.run; if (al.id !== 'scarecrow') return; r.strawHits = (r.strawHits || 0) + 1; if (m.def.boss) r.bossStraw = true;
  if (tal().pointy && cheb(m, al) <= 1) r.poke = [...(r.poke || []), m];
  if (gone && tal().secondCrop) plant(al.x, al.y, 1, 6, 2);
}
// Pointy Straw, once everyone's finished moving: killing something in the middle of its own turn is asking for trouble.
export function pokes() { const r = G.run, l = r.poke; r.poke = null; for (const m of l || []) if (r.monsters.includes(m)) hurt(m, Math.max(1, Math.round(force() * tal().pointy)), '#d8b860', 'Pointy Straw'); }

// ---- the abilities that don't work like anybody else's ----
// use: does it, or says why not and returns false. auto: whether Auto wants it now ({ dir } to say who or where).

const wall = () => G.run.ward;
// The Mason's Buttress: blocks that stand on the floor. They're summons that don't do anything, so whatever wants past has to knock one down.
export const blocks = () => (G.run.allies || []).filter(al => al.block);
function blocksUp(a) {
  const r = G.run, foe = seen().sort((m, n) => cheb(m, r.p) - cheb(n, r.p))[0]; if (!foe) return 0;
  const far = t => (t.x - foe.x) ** 2 + (t.y - foe.y) ** 2, spots = DIRS.map(([dx, dy]) => ({ x: r.p.x + dx, y: r.p.y + dy })).filter(t => !taken(t.x, t.y)).sort((p, q) => far(p) - far(q)).slice(0, a.blocks);
  const hp = Math.max(1, Math.round(G.stats.maxHp * a.blockPct / 100)); r.allies = (r.allies || []).filter(al => !al.block);
  for (const t of spots) newAlly({ id: 'wallblock', name: 'Buttress', from: 'buttress', x: t.x, y: t.y, hp, max: hp, dmg: [0, 0], armor: G.stats.armor, turns: a.blockTurns, still: true, block: true, pull: 0 });
  return spots.length;
}
// Whether there's a block between these two, so an arrow won't get there.
export const walled = (from, to) => { const l = blocks(); return l.length > 0 && shotLine(from.x, from.y, to.x, to.y).some(([x, y]) => l.some(b => b.x === x && b.y === y)); };
export const KIT = {
  bones: { use: roll, auto: () => seen().length > 0 && {} },
  cutlosses: { use: a => { const n = owedBack(a); if (!n) { log("You haven't lost anything lately."); return false; } heal(n, true, a.id); log('You take some of it back.', 'good'); return true; }, auto: a => { const n = owedBack(a); return n >= G.stats.maxHp * 0.15 && G.stats.maxHp - G.run.hp >= n * 0.8 && {}; } },
  hotstreak: { use: a => { G.run.streak = { turns: a.streak + 1 }; emit(null, 'hot streak', '#e06a8a'); log("You can't lose.", 'good'); return true; }, auto: () => (seen().some(big) || seen().length >= 4) && {} },
  twinstring: { use: a => { G.run.twin = { turns: a.twin + 1 }; emit(null, 'twin string', '#b58af0'); log('You string it twice.', 'good'); return true; }, auto: () => (seen().some(big) || seen().length >= 4) && {} },
  mortar: { use: a => { if (G.run.ward >= guardCap()) { log("There's no room for any more."); return false; } pileGuard(G.stats.maxHp * a.mortar / 100); log('You slap on some more wall.', 'good'); return true; }, auto: a => near(3).length > 0 && wall() + guardOf(G.stats.maxHp * a.mortar / 100) * 0.7 <= guardCap() && {} },
  buttress: { use: a => { const n = blocksUp(a); if (!n) { log("There's nowhere to put it."); return false; } emit(null, 'buttress', '#c8906a'); log('Let them get through that.', 'good'); return true; },
    // Before they get to you, while there's still room for it.
    auto: () => { const l = seen().filter(m => m.awake && cheb(m, G.run.p) <= 5); return !blocks().length && (l.length >= 2 || l.some(big)) && near(1).length <= 2 && {}; } },
  bringdown: { use: (a, o) => { const r = G.run, up = blocks(), l = r.monsters.filter(m => inView(m) && (cheb(m, r.p) <= a.radius || up.some(b => cheb(m, b) <= 1))), n = Math.round(r.ward * a.downPct / 100); if (!n) { log("There's no wall to knock over."); return false; } if (!l.length) { log("There's nobody under it."); return false; }
    r.ward = 0; ring(r.p, a.radius, '#c8906a'); for (const b of up) ring(b, 1, '#c8906a'); r.allies = (r.allies || []).filter(al => !al.block); log('Down it comes.', 'good'); for (const m of l) strike(m, 0, [n, n], { ability: true, mult: o.fx.mult }); return true; },
    auto: a => { const up = blocks(), l = seen().filter(m => cheb(m, G.run.p) <= a.radius || up.some(b => cheb(m, b) <= 1)), n = wall() * a.downPct / 100; return wall() >= G.stats.maxHp * 0.2 && G.run.hp > G.stats.maxHp * 0.5 && (l.length >= 3 || l.some(m => m.hp <= n && m.hp > avg())) && {}; } },
  keystone: { use: a => { const r = G.run; r.ward = Math.max(r.ward, guardCap()); r.keystone = { turns: a.keystone + 1 }; emit(null, `guard ${r.ward}`, '#bfe0ff'); log("That's the last one in. It's a proper wall now.", 'good'); return true; }, auto: () => near(1).length > 0 && wall() < guardCap() / 2 && (G.run.hp < G.stats.maxHp * 0.7 || near(2).some(big)) && {} },
  pitchfork: { use: (a, o) => { const r = G.run, m = monAt(r.p.x + o.dx, r.p.y + o.dy); if (!m) { log("Nobody's next to you that way."); return false; } const n = monAt(m.x + o.dx, m.y + o.dy); lunge(r.p, m);
    for (const t of [n, m]) if (t && r.monsters.includes(t)) { strike(t, a.power, a.damage, o.fx); if (r.monsters.includes(t)) push(t, 1); } return true; }, auto: (a, o) => { const at1 = o.beside(a); at1.sort((p, q) => !!monAt(q.m.x + q.d[0], q.m.y + q.d[1]) - !!monAt(p.m.x + p.d[0], p.m.y + p.d[1])); return at1[0] && { dir: at1[0].d }; } },
  sow: { use: (a, o) => { if (!o.aim) { log('No clear shot at that.'); return false; } shot('vine', G.run.p, o.aim); plant(o.aim.x, o.aim.y, a.radius, a.patch, a.snag); log('Brambles come up.', 'good'); return true; },
    auto: (a, o) => { const n = m => o.blast(a, m).hits.filter(x => !(x.root > 0)).length, t = o.targets(a).sort((p, q) => n(q) - n(p))[0]; return t && (n(t) >= 2 || big(t) && !t.root) && { dir: t }; } },
  muck: { use: (a, o) => { if (!o.aim) { log('No clear shot at that.'); return false; } const { center, hits } = o.blast; shot('muck', G.run.p, center); ring(center, a.radius, '#8a7040');
    for (const m of hits) { m.weak = { mult: Math.min(0.7, m.weak?.mult || 1), turns: a.muckTurns, who: 'muck' }; m.mucky = a.muckTurns + 1; wake(m); emit(m, 'mucky', '#a8905a'); } log("That's not coming out.", 'good'); if (tal().muckSow) plant(center.x, center.y, a.radius, 6, 2); return true; },
    auto: (a, o) => { const n = m => o.blast(a, m).hits.filter(x => !x.mucky).length, t = o.targets(a).sort((p, q) => n(q) - n(p))[0]; return t && (n(t) >= 2 || big(t) && !t.mucky) && { dir: t }; } },
  harvest: { use: (a, o) => { const r = G.run, l = seen().filter(m => m.root > 0); if (!l.length) { log("Nothing you can see is Rooted."); return false; } for (const m of l) strike(m, a.power, a.damage, o.fx); heal(Math.round(G.stats.maxHp * a.reap / 100) * l.length, true, a.id); log('In it all comes.', 'good'); return true; },
    auto: () => { const l = seen().filter(m => m.root > 0); return (l.length >= 2 || l.some(big)) && {}; } },
  bumper: { use: a => { const r = G.run, was = strawmen().length; if (!putUp(3)) { log("There's no room for them."); return false; } for (const al of strawmen().slice(was)) plant(al.x, al.y, 1, a.patch, a.snag); log("It's been a good year.", 'good'); return true; }, auto: () => { const l = near(5); return (l.length >= 3 || l.some(big)) && {}; } },
};
export const use = (a, o) => (KIT[a.id] || KIT3[a.id]).use(a, o);
export const auto = (a, o) => (KIT[a.id] || KIT3[a.id]).auto(a, o) || null;
