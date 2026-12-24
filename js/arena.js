// The Showground (design/ARENA.md): short fights you play by hand, on the road west of town. An act is a boss from one of the
// dungeons, told bigger: what he's about to do is marked on the floor a turn or two ahead, and there's a trick to beating him.
// The rules every act shares come first (marked tiles, the crowd, being off balance, pay), then each act's script. The words and
// numbers are in data/arena.json. No DOM here, like game.js, which calls the hooks at the top of ACTS.
import { D } from './data.js';
import { G, DIRS, barAbilities, beginRun, levelFor, levelEdge, log, emit, shot, lunge, ring, cheb, walkable, monAt, allyAt, onFoot, clearShot, shotLine,
  the, The, stepToward, spawnMonster, monsterAttack, hitAlly, gainMana, heal, hurt, updateFov, endRun, kitFloor } from './game.js';
import { WALL, FLOOR } from './map.js';
import { chance, pick } from './rng.js';
import { writeSave } from './save.js';
import { supplyOf } from './buildings.js';
import { isShort, startShort, shortDown, shortTick } from './short.js';
import { lessonCheck, lessonTick, lessonEnd } from './practical.js';

const A = () => D.arena, R = () => G.run;
const at = (x, y) => y * R().map.w + x;

// ---- what's open, and what it pays ----

export const actIds = () => Object.keys(A().acts);
export const actDef = id => A().acts[id] || A().shorts[id]; // an act, or a short version (short.js): they're paid the same way
export const showOpen = s => (s.clears?.[A().opens] || 0) > 0;
export const actOpen = (s, id) => (s.clears?.[actDef(id).dungeon] || 0) > 0;
export const arenaOf = s => (s.arena ||= { wins: {}, tries: {}, tall: {}, purse: {} });
export const winsOf = (s, id) => s.arena?.wins?.[id] || 0;
export const triesOf = (s, id) => s.arena?.tries?.[id] || 0;
export const actLevel = id => actDef(id).level;
// The tall story: the same act a couple of levels above you, once you're well past it and have beaten it as written.
const mine = s => levelFor(s.totalXp || 0);
export const tallLevel = s => mine(s) + A().purse.tallLevels;
export const tallOpen = (s, id) => winsOf(s, id) > 0 && mine(s) >= actLevel(id) + A().purse.tallFrom;
// How full the purse is, 0 to 1. A win empties it, and it fills back up as you clear floors in the dungeons.
export const purseOf = (s, id) => Math.min(1, (s.arena?.purse?.[id] ?? A().purse.floors) / A().purse.floors);
// What a win would pay right now: { supply, gold }.
export function payFor(s, id, { tall = false, clean = false } = {}) {
  const p = A().purse, pay = actDef(id).pay, full = purseOf(s, id);
  const k = (p.low + (1 - p.low) * full) * (winsOf(s, id) ? 1 : p.first) * (tall ? p.tall : 1) * (clean ? p.clean : 1);
  return { supply: Math.max(1, Math.round(pay.supply * k)), gold: Math.max(1, Math.round(pay.gold * k)) };
}
// n floors pass in the dungeons. Returns lines for the run's summary.
export function arenaTick(s, n) {
  const purse = s.arena?.purse, full = A().purse.floors, out = [];
  if (!purse || !n) return out;
  for (const id of Object.keys(purse)) {
    const was = purse[id];
    purse[id] = Math.min(full, was + n);
    if (was < full && purse[id] >= full) out.push(id);
  }
  return out.length ? [out.length > 1 ? `Word is there's a full purse on ${out.length} acts at the Showground.` : `Word is there's a full purse on ${actDef(out[0]).name} at the Showground.`] : [];
}

// ---- starting one ----

const PAD = 4; // the ground round the ring, where the crowd stands
function makeRing(rows) {
  const n = rows.length + 2 * PAD, t = new Uint8Array(n * n).fill(WALL), spots = {}, props = [];
  rows.forEach((row, y) => [...row].forEach((c, x) => {
    if (c !== '#') t[(y + PAD) * n + x + PAD] = FLOOR; else props.push([x + PAD, y + PAD]);
    if (/[A-Za-z]/.test(c)) (spots[c] ||= []).push({ x: x + PAD, y: y + PAD });
  }));
  return { w: n, h: n, t, start: spots.P[0], end: spots.B[0], rooms: [], ring: { x: PAD, y: PAD, w: rows[0].length, h: rows.length }, spots, props };
}
export function startAct(id, { tall = false } = {}) {
  if (isShort(id)) { startShort(id, { tall }); return; }
  const s = G.save, a = actDef(id), lvl = tall ? Math.max(actLevel(id), tallLevel(s)) : actLevel(id), m = makeRing(a.ring);
  beginRun(a.dungeon, { name: 'The Showground', levels: [lvl, lvl], floors: [{ monsters: 0, spawn: {} }], size: [m.w, m.h] }, {
    hard: 0, modes: [], pack: {}, home: {}, freePots: 0, objective: null, questFloor: {},
    map: m, seen: new Uint8Array(m.w * m.h).fill(1), vis: new Uint8Array(m.w * m.h).fill(1), p: { ...m.start },
    monsters: [], items: [], stairs: null, portal: null, once: {}, warn: [],
    arena: { id, lvl, tall, turns: 0, cheers: 0, clean: true, won: false, theirs: false, next: null, fallen: [] },
  });
  const r = R(), b = spawnMonster(a.boss, m.end.x, m.end.y), hit = hitFor(a.hit);
  b.def = { ...b.def, hp: Math.round(b.def.hp * a.hp * (tall ? A().tallHp : 1)), damage: hit, armor: a.armor || 0, range: a.range, shot: a.shot || b.def.shot, summon: null, escort: null, unique: null, curse: 0, dodge: 0 };
  Object.assign(b, { hp: b.def.hp, act: id, awake: true, n: 0, size: a.size || 1.5, steady: 0, take: a.guard ?? 1 });
  r.arena.boss = b;
  arenaOf(s).tries[id] = triesOf(s, id) + 1;
  log(`${tall ? 'The tall story: ' : ''}${a.name}.`, 'big');
  log(`"${a.patter}"`);
  ACTS[id].start?.(b);
  kitFloor(); tracks(); updateFov();
}
export const inAct = () => !!R()?.arena;
// Walk out through the gate: it costs nothing, like losing.
export function leaveAct() { if (inAct() && !R().over) endRun('left'); }

// ---- the shared rules ----

// The numbers and the script in play. The Patron borrows other people's acts (r.arena.as), with a few numbers of his own on top.
const a = () => { const sh = R().arena, own = actDef(sh.id); return sh.as ? { ...actDef(sh.as), them: 'him', ...own.over } : own; };
const script = () => ACTS[R().arena.as || R().arena.id];
const inRing = (x, y) => { const g = R().map.ring; return x >= g.x && y >= g.y && x < g.x + g.w && y < g.y + g.h; };
const solid = (x, y) => R().map.t[at(x, y)] === WALL;
const free = (x, y) => walkable(x, y) && !monAt(x, y) && !allyAt(x, y) && !(x === R().p.x && y === R().p.y);
// Ring tiles that pass a test, as map indexes.
function tilesWhere(f) {
  const g = R().map.ring, out = [];
  for (let y = g.y; y < g.y + g.h; y++) for (let x = g.x; x < g.x + g.w; x++) if (!solid(x, y) && f(x, y)) out.push(at(x, y));
  return out;
}
const square = (c, n) => tilesWhere((x, y) => Math.max(Math.abs(x - c.x), Math.abs(y - c.y)) <= n);
// Which of the eight ways something is.
const dirTo = (from, to) => { const k = Math.round(Math.atan2(to.y - from.y, to.x - from.x) / (Math.PI / 4)) * Math.PI / 4; return [Math.round(Math.cos(k)), Math.round(Math.sin(k))]; };
// A hit is a share of a typical player's Health at the act's level, a bit more or less if you're under or over it.
export function hitFor(k, lvl = R().arena.lvl) {
  const h = A().health, v = k * (h[0] + h[1] * lvl) * levelEdge(lvl).damage;
  return [Math.max(1, Math.round(v * 0.9)), Math.max(1, Math.round(v * 1.1))];
}
// What's coming next, over the boss's head. hot: it's on its way now.
const tell = (text, hot = false) => { R().arena.next = { text, hot }; };
// How much of what you do gets through right now, for the card. An act can have its own line ('state').
export function actState() {
  const b = R().arena.boss, S = script(), pc = k => `${Math.round(100 * k)}%`;
  if (b.open) return `Off balance: everything you do counts for ${pc(b.open.take)}`;
  return S.state?.(b) || (R().arena.as ? `Being ${the({ def: D.monsters[a().boss] })}, on guard: ${pc(b.take)} gets through` : '') || (b.take < 1 ? `On guard: only ${pc(b.take)} of what you do gets through` : 'Everything you do gets through');
}

// Mark tiles. They go off at the start of the monsters' turn, once you've had 'turns' actions. wind: a stun stops it.
// line: it follows you, and anything solid in between blocks it. share: how hard it hits.
function mark(b, tiles, turns, o = {}) {
  const r = R(), w = { by: b, tiles, t: turns, had: !!o.line || tiles.includes(at(r.p.x, r.p.y)), share: 0, noun: 'swing', hits: 'It lands on you', color: '#ff5a3a', ...o };
  r.warn.push(w);
  return w;
}
const winding = b => R().warn.some(w => w.by === b && w.wind);
const drop = w => { const i = R().warn.indexOf(w); if (i >= 0) R().warn.splice(i, 1); };
// A line mark follows you about.
function tracks() {
  const r = R();
  for (const w of r.warn) if (w.line) {
    const path = [...shotLine(w.by.x, w.by.y, r.p.x, r.p.y), [r.p.x, r.p.y]], stop = path.findIndex(([x, y]) => solid(x, y));
    w.blocked = stop >= 0; w.tiles = (stop >= 0 ? path.slice(0, stop) : path).map(([x, y]) => at(x, y)); w.stop = stop >= 0 ? path[stop] : null;
  }
}
// The crowd likes it when you get out of the way: some mana and a little Health, and it counts as a kill for anything that
// recharges on kills. big: they love it when you work out the trick.
export function cheer(big = false) {
  const r = R(), c = A().cheer;
  r.arena.cheers++;
  gainMana(Math.max(c.least, Math.round(G.stats.maxMana * (big ? c.bigMana : c.mana))), 'The crowd');
  heal(Math.max(1, Math.round(G.stats.maxHp * (big ? c.bigHealth : c.health))), false);
  for (const k in r.kcds) if (r.kcds[k] > 0) r.kcds[k]--;
  emit(null, big ? 'a roar!' : 'a cheer', '#ffd870');
  r.fx.at(-1).crowd = big ? 2 : 1; // they jump about (ringview.js)
  log(pick(big ? A().roars : A().cheers), 'good');
}
// A boss is on its guard ('guard' in arena.json: the share of your damage that gets through) until it's off balance. Then it can't
// do anything, and everything you do to it counts for more. You get exactly 'turns' actions out of it, or fewer if you do so
// much damage that it's had enough ('cap', a share of its Health), so nobody's act is over in one go.
function openUp(b, [turns, take], why) {
  const r = R();
  b.open = { turns, take, got: 0, fresh: !r.arena.theirs };
  r.warn = r.warn.filter(w => !(w.by === b && w.wind));
  if (why) log(why, 'good');
}
// The ordinary hit: whoever's next to it, or you across the ring if it has something to throw. True if there was anyone to hit.
function poke(b) {
  const r = R(), als = onFoot(r), reach = b.def.range || 1;
  const can = t => cheb(b, t) <= 1 || (reach > 1 && cheb(b, t) <= reach && clearShot(b, t));
  const al = als.find(x => x.uid === b.taunt && can(x)) || (cheb(b, r.p) > 1 && als.find(x => cheb(x, b) <= 1)), to = al || (can(r.p) ? r.p : null);
  if (!to) return false;
  const far = cheb(b, to) > 1;
  r.beat++;
  if (far) shot(b.def.shot || 'arrow', b, to); else lunge(b, to);
  if (al) hitAlly(b, al, far, al.block ? Math.ceil(al.max / 3) : 1); else monsterAttack(b, far); // three swings at most for a block, however far past it you are
  return true;
}
// Off to another tile in one go, sliding across so you can see where it went. glide: several at once, [who, to, bow], where bow
// makes it swing out sideways on the way so two of them can pass each other.
function glide(list, ms) {
  const r = R(); r.beat++;
  for (const [who, to, bow] of list) { r.fx.push({ slide: [[who.x, who.y], [to.x, to.y]], who, ms, bow, t0: 0, beat: r.beat }); [who.x, who.y] = [to.x, to.y]; }
}
const jump = (b, to, ms) => glide([[b, to]], ms);
const puff = (tiles, color = '#8a8078') => R().fx.push({ blast: tiles, color, t0: 0, beat: R().beat });
// Every tile in a straight line from b, up to whatever's solid.
function beam(b, dx, dy) { const out = []; for (let x = b.x + dx, y = b.y + dy; inRing(x, y) && !solid(x, y); x += dx, y += dy) out.push(at(x, y)); return out; }
const inLine = (p, q) => p.x === q.x || p.y === q.y || Math.abs(p.x - q.x) === Math.abs(p.y - q.y);
// The boss does something to you that no mark warned you about, because you got it wrong.
function punish(b, share, noun, hits) { R().arena.clean = false; monsterAttack(b, true, { dmg: hitFor(share), sure: true, noun, hits }); }
// One step towards a spot: next to you, or whatever passes the test.
function walk(b, goal = (x, y) => Math.max(Math.abs(x - R().p.x), Math.abs(y - R().p.y)) <= 1 && free(x, y)) {
  const go = g => { const st = stepToward(b, g, (x, y) => !free(x, y)); if (!st || !free(st[0], st[1])) return false; [b.x, b.y] = st; return true; };
  if (go(goal)) return true;
  // No way round a Buttress: up to the nearest block of it, and the next swing's for that (poke).
  const wall = onFoot().filter(al => al.block);
  return wall.length > 0 && go((x, y) => free(x, y) && wall.some(k => cheb({ x, y }, k) <= 1));
}
// The free tile nearest a spot, for anything that turns up mid-act.
function spotNear(c, ok = () => true) {
  const g = R().map.ring; let best = null, d = 99;
  for (let y = g.y; y < g.y + g.h; y++) for (let x = g.x; x < g.x + g.w; x++) { const k = Math.hypot(x - c.x, y - c.y); if (k < d && free(x, y) && ok(x, y)) { d = k; best = { x, y }; } }
  return best;
}
// Company: n of something, coming over the fence on the far side from you.
function company(id, n, why) {
  const r = R(), g = r.map.ring, edge = [];
  for (let y = g.y; y < g.y + g.h; y++) for (let x = g.x; x < g.x + g.w; x++) if (x === g.x || y === g.y || x === g.x + g.w - 1 || y === g.y + g.h - 1) edge.push({ x, y });
  for (let i = 0; i < n; i++) {
    const to = edge.filter(t => free(t.x, t.y) && cheb(t, r.p) >= 3).sort(() => Math.random() - 0.5)[0] || spotNear(r.p);
    if (to) Object.assign(spawnMonster(id, to.x, to.y), { awake: true, summoned: true });
  }
  if (why) log(why, 'bad');
}
// Something with Health and a part in the act, but no attack of its own: a root, a hood, one of the drowned. Things that only take
// up room, and can't be hit, are r.extras: [{ x, y, cell, color, off, say }].
function still(name, at, hp, cell, color, role = 'still') {
  const lvl = R().arena.lvl, m = { id: role, def: { name, hp, damage: [0, 0], armor: 0, lvl, xp: 0, color }, x: at.x, y: at.y, hp, awake: true, stun: 0, role, cell };
  R().monsters.push(m);
  return m;
}

// ---- the hooks game.js calls ----

// The start of the monsters' turn: whoever's off balance gets a turn closer to finding their feet, then the marks go off.
export function actMarks() {
  const r = R(); if (r.arena.lesson) return; if (r.arena.short) return;
  const S = script();
  r.arena.theirs = true; r.arena.turns++;
  for (const m of r.monsters) if (m.open) {
    const enough = m.open.got >= (a().cap ?? A().cap) * m.def.hp;
    if (m.open.fresh && !enough) m.open.fresh = false;
    else if (--m.open.turns <= 0 || enough) { m.open = null; m.n = 0; S.shut?.(m); }
  }
  S.tick?.(r.arena.boss);
  tracks();
  for (const w of [...r.warn]) {
    if (r.over || r.arena.won) return;
    if (!r.warn.includes(w)) continue;
    if (w.by !== r.arena.boss && !r.monsters.includes(w.by)) { drop(w); continue; }
    if (w.wind && (w.by.stun > 0 || (w.charge && w.by.root > 0))) { drop(w); log(`That stops ${w.by === r.arena.boss ? a().them || 'him' : 'it'} in the middle of it.`, 'good'); S.stopped?.(w.by, w); continue; }
    if (--w.t > 0) continue;
    drop(w); land(w);
  }
}
function land(w) {
  const r = R(), b = w.by, S = script();
  r.beat++;
  if (w.line) shot(w.shot || 'arrow', b, w.stop ? { x: w.stop[0], y: w.stop[1] } : r.p);
  else r.fx.push({ blast: w.tiles, color: w.color, t0: 0, beat: r.beat });
  const caught = w.line ? !w.blocked : w.tiles.includes(at(r.p.x, r.p.y));
  if (caught) { r.arena.clean = false; monsterAttack(b, true, { dmg: hitFor(w.share), sure: true, noun: w.noun, hits: w.hits }); }
  else if (w.had && !w.quiet) cheer();
  if (r.over) return;
  for (const al of onFoot(r)) if (w.tiles.includes(at(al.x, al.y))) hitAlly({ ...b, def: { ...b.def, damage: hitFor(w.share) } }, al, true);
  S.land?.(b, w, caught);
}
// The boss's turn (when it isn't stunned).
export function actTurn(b, rooted) {
  if (ACTS[R().arena.id].phase?.(b)) return;
  const S = script();
  if (!R().arena.as && !b.halved && (b.hp <= b.def.hp / 2 || R().arena.tall)) { b.halved = true; S.half?.(b); }
  if (b.open) { S.opened?.(b, rooted); return; }
  if (winding(b)) return;
  b.n++;
  S.turn(b, rooted);
}
// Everyone else with a part to play. Roots and the like just stand there.
export function actRole(m, rooted) { script().role?.(m, rooted); }
// Something got hit for d.
export function actHurt(m, d) { if (m.open) m.open.got += d; script().hurt?.(m, d); }
// Something's dead. Once it's the boss, that's the act.
export function actDown(m) {
  const r = R(); if (r.arena.lesson) { lessonCheck(); return; } if (r.arena.short) { shortDown(m); return; }
  if (m.act) { r.arena.won = true; r.warn = []; log('The crowd goes wild.', 'big'); return; }
  script().gone?.(m);
}
// After the monsters have moved: what's following you catches up.
export function showTick() { if (R().arena.lesson) { lessonTick(); return; } if (R().arena.short) { shortTick(); return; } R().arena.theirs = false; tracks(); }

// It's over: won, lost or walked out. Only a win pays, and nothing's lost either way.
export function actEnd(kind) {
  if (R().arena.lesson) { lessonEnd(kind); return; }
  if (R().sim) return; // a bot thinking ahead on a copy (tools/arena.mjs)
  const r = R(), s = G.save, sh = r.arena, ar = arenaOf(s), id = sh.id, sup = supplyOf(actDef(id).dungeon);
  if (sh.short) sh.clean = sh.turns <= actDef(id).par; // for a short version, the quarter more is for being quick
  sh.end = { kind, first: kind === 'victory' && !winsOf(s, id), full: purseOf(s, id) };
  if (kind === 'victory') {
    const pay = payFor(s, id, sh);
    s.gold += pay.gold;
    if (sup) s.supplies[sup] = (s.supplies[sup] || 0) + pay.supply;
    sh.end.pay = { ...pay, id: sup };
    ar.wins[id] = winsOf(s, id) + 1; ar.purse[id] = 0;
    if (sh.tall) ar.tall[id] = Math.max(ar.tall[id] || 0, sh.lvl);
  }
  writeSave(s);
  G.onEnd(kind);
}

// ---- the acts ----
// start, turn (its turn, n counting up since the last big move), land (a mark went off), half (once, at half Health), opened (its
// turns while off balance), shut (it's found its feet), stopped (a stun broke its wind-up), hurt, gone (something else died), role, tick.
const ACTS = {
  // He's all club. The swing covers everything in front of him two tiles out, so back is no good, and his side is.
  // From half Health he also brings it straight down on everything next to him: then his side's no good, and back is.
  chief: {
    start() { tell('Walking up to you'); },
    turn(b, rooted) {
      const r = R(), every = b.halved ? a().quick : a().every;
      if (b.n >= every && cheb(b, r.p) <= 2) {
        const [dx, dy] = dirTo(b, r.p), far = dx && dy ? 2 : 1;
        b.n = 0;
        if (b.halved && cheb(b, r.p) <= 1 && (b.slam = b.slam === undefined || (!b.slam && chance(0.6)))) {
          mark(b, square(b, 1).filter(i => i !== at(b.x, b.y)), 1, { wind: true, slam: true, share: a().big, noun: 'club', hits: 'The club comes straight down on you' });
          log(`${The(b)} takes the club in both hands and lifts it straight up.`, 'bad'); tell('Straight down', true);
          return;
        }
        mark(b, tilesWhere((x, y) => cheb({ x, y }, b) <= 2 && (x - b.x) * dx + (y - b.y) * dy >= far), 1, { wind: true, share: a().big, noun: 'club', hits: 'The club comes down on you' });
        log(`${The(b)} heaves the club up over his head.`, 'bad'); tell('Swinging the club', true);
        return;
      }
      if (!poke(b) && !rooted) walk(b);
      tell(every - b.n > 0 ? `Big swing in ${every - b.n + 1}` : 'Big swing next');
    },
    land(b, w, caught) { if (!caught) { openUp(b, a().open, w.slam ? "The club goes into the ground up to the handle, and it won't come out." : 'The club goes past you and takes him with it.'); tell('Off balance'); } },
    stopped() { tell('Getting the club back up'); },
    half() { company('rat', 2, '"Boys!" Two rats come in under the fence.'); log('He gets a second grip on the club. Now it can come down two ways.', 'bad'); },
  },
  // He never misses, so be behind something. Then he has to come and get his arrow back.
  captain: {
    start(b) { b.hop = 0; tell('Throwing things at you'); },
    turn(b, rooted) {
      const r = R(), every = b.halved ? a().quick : a().every, clear = clearShot(b, r.p);
      if (b.hop > 0) b.hop--;
      if (b.n >= every && clear) {
        b.n = 0;
        mark(b, [], 2, { wind: true, line: true, share: a().big, noun: 'arrow', hits: 'The arrow goes right through you' });
        log('The Bandit Captain takes out his last arrow and draws it back.', 'bad'); tell('Taking aim', true);
        return;
      }
      if (cheb(b, r.p) <= 1 && !b.hop && !rooted) {
        // Over your head and away.
        const g = tilesWhere((x, y) => free(x, y) && cheb({ x, y }, b) <= 3 && cheb({ x, y }, r.p) >= 3), far = g.map(i => ({ x: i % r.map.w, y: Math.floor(i / r.map.w) })).filter(t => clearShot(t, r.p));
        if (far.length) { const to = pick(far); emit({ x: b.x, y: b.y }, 'hup!', '#e8b0a0'); jump(b, to); b.hop = 4; log('The Bandit Captain jumps clear.'); return; }
      }
      if (!poke(b) && !rooted) walk(b, (x, y) => free(x, y) && cheb({ x, y }, r.p) >= 2 && clearShot({ x, y }, r.p));
      tell(every - b.n > 0 ? `Last arrow in ${every - b.n + 1}` : clear ? 'Last arrow next' : "Looking for a clear shot");
    },
    land(b, w) {
      if (!w.blocked) { tell('Throwing things at you'); return; }
      b.fetch = { x: w.stop[0], y: w.stop[1] }; b.pull = 0;
      openUp(b, a().open, 'The arrow sticks in the wagon. He has to come and get it.'); cheer(true);
      tell('Getting his arrow back');
    },
    opened(b, rooted) {
      if (cheb(b, b.fetch) > 1) { if (!rooted) walk(b, (x, y) => free(x, y) && cheb({ x, y }, b.fetch) <= 1); return; }
      if (++b.pull >= a().pull) { b.open = null; b.n = 0; log("He's got his arrow back.", 'bad'); tell('Throwing things at you'); } else if (b.pull === 1) log("He's got a boot up on the wagon, pulling at it.");
    },
    half() { company('wolf', 2, 'He whistles, and two wolves come over the fence.'); },
  },
  // Everything you kill is something he can bring back, and he has to kneel down to do it.
  abbot: {
    start(b) { for (const t of R().map.spots.s) spawnMonster('skeleton', t.x, t.y).awake = true; b.k = 0; tell('Coming for you'); },
    turn(b, rooted) {
      const r = R(), every = b.halved ? a().quick : a().every, fallen = r.arena.fallen;
      if (b.pray) { if (--b.pray > 0) { tell(`Praying: ${b.pray} more`, true); return; } this.risen(b); return; }
      b.k++;
      if (b.k >= every + 2 && fallen.length) {
        // He goes over to whoever fell nearest and kneels next to them.
        const by = fallen.slice().sort((f, g) => cheb(f, b) - cheb(g, b))[0];
        if (cheb(by, b) > 1 && !rooted && walk(b, (x, y) => free(x, y) && cheb({ x, y }, by) <= 1)) { tell('Going over to the dead'); return; }
        b.k = 0; b.pray = a().pray; b.took = 0; b.take = 1;
        log(`The Hollow Abbot kneels down to pray for the dead.`, 'bad'); tell(`Praying: ${b.pray} more`, true);
        return;
      }
      if (b.n >= every) {
        b.n = 0;
        mark(b, square(r.p, 1), 2, { share: a().big, noun: 'hands', hits: 'Cold hands come up out of the ground at you', color: '#b08ae0' });
        log('The ground goes cold under you.', 'bad');
      }
      if (!poke(b) && !rooted) walk(b);
      tell(fallen.length ? every + 2 - b.k > 0 ? `Prayer in ${every + 2 - b.k}` : 'Praying next' : 'Coming for you');
    },
    risen(b) {
      b.take = a().guard;
      const r = R(), up = r.arena.fallen.splice(0, a().rise);
      for (const f of up) { const t = spotNear(f); if (t) Object.assign(spawnMonster(f.id, t.x, t.y), { awake: true, summoned: true }); }
      const h = Math.min(b.def.hp - b.hp, Math.round(b.def.hp * a().mend));
      if (h > 0) { b.hp += h; emit(b, `+${h}`, '#7ee07a'); }
      log(`He finishes his prayer, and ${up.length === 1 ? 'the dead gets' : `${up.length} of the dead get`} back up.`, 'bad'); tell('Coming for you');
    },
    broken(b) { b.pray = 0; b.k = 0; b.take = a().guard; openUp(b, a().open, "That knocks him out of his prayer."); cheer(true); tell('Off balance'); },
    state: b => b.pray ? `Kneeling: ${a().need - b.took} more hit${a().need - b.took === 1 ? '' : 's'} before he's done breaks it` : '',
    hurt(b) { if (b.pray && b.hp > 0 && !R().arena.theirs && ++b.took >= a().need) this.broken(b); },
    tick(b) { if (b?.pray && b.stun > 0) this.broken(b); },
    gone(m) { const f = R().arena.fallen; if (m.id === 'skeleton' && f.length < a().rise) f.push({ id: m.id, x: m.x, y: m.y }); },
    half() { company('skeleton', 1, 'Another one climbs up out of the ground.'); },
  },
  // It hardly feels a thing until its roots are cut, all four of them, and then they grow back.
  heartrot: {
    start(b) { this.grow(b); tell('Lashing out straight next'); },
    grow(b) {
      for (const t of R().map.spots.r) { const to = free(t.x, t.y) ? t : spotNear(t); if (to) still('Root', to, Math.max(1, Math.round(b.def.hp / a().hp * a().root)), 'px:arroot', '#8aa050', 'root'); }
    },
    turn(b) {
      const r = R(), n = b.halved ? a().quick : a().every;
      b.k = (b.k || 0) + 1;
      if (cheb(b, r.p) <= 1) poke(b);
      if (r.over) return;
      if (b.k % 7 === 0) { mark(b, square(r.p, 1), 2, { share: a().big, noun: 'thorns', hits: 'Thorns come up through the floor at you', color: '#c8b040' }); log('Thorns are coming up under you.', 'bad'); }
      if (b.n >= n) {
        const dx = (x, y) => Math.abs(x - b.x), dy = (x, y) => Math.abs(y - b.y);
        mark(b, tilesWhere((x, y) => b.cross ? dx(x, y) === dy(x, y) && dx(x, y) > 0 : (dx(x, y) === 0) !== (dy(x, y) === 0)), 1, { wind: true, share: a().big, noun: 'lash', hits: 'It lashes you' });
        tell(b.cross ? 'Lashing out on the diagonal' : 'Lashing out straight', true);
        b.n = 0; b.cross = !b.cross;
      } else tell(b.cross ? 'Diagonal lash next' : 'Straight lash next');
    },
    gone(m) {
      const r = R(), left = r.monsters.filter(o => o.role === 'root').length;
      if (m.role !== 'root') return;
      if (left) { log(`That's one root cut. ${left} to go.`, 'good'); return; }
      r.warn = []; openUp(r.arena.boss, a().open, 'The last root goes, and the heart splits open.'); cheer(true); tell('Split open');
    },
    state(b) { const n = R().monsters.filter(o => o.role === 'root').length; return n ? `${n} root${n === 1 ? '' : 's'} left: only ${Math.round(100 * b.take)}% gets through to the heart` : ''; },
    shut(b) { this.grow(b); b.cross = false; log('New roots push up through the sawdust.', 'bad'); tell('Straight lash next'); },
    half() { company('sapsprite', 2, 'Two Sap Sprites shake loose.'); },
  },
  // The shell game. He pulls his hood up between two empty ones and they swap places. Keep your eye on him.
  fence: {
    start() { tell('Throwing whatever he has'); },
    turn(b, rooted) {
      const r = R(), every = b.halved ? a().quick : a().every;
      if (r.arena.hoods) return;
      if (b.n >= every && this.hide(b)) return;
      if (b.n % 3 === 2 && inLine(b, r.p)) {
        mark(b, beam(b, ...dirTo(b, r.p)), 1, { wind: true, share: a().knife, noun: 'knife', hits: 'A knife gets you' });
        tell('Throwing a knife', true);
        return;
      }
      if (!poke(b) && !rooted) walk(b);
      tell(every - b.n > 0 ? `Smoke in ${every - b.n + 1}` : 'Smoke next');
    },
    // Into the smoke, on one of the rows of three. He can't be hit while they're on the move.
    hide(b) {
      const r = R(), S = D.sprites.monsters, here = t => t.x === b.x && t.y === b.y;
      const rows = ['h', 'i', 'j'].map(k => r.map.spots[k]).filter(row => row.every(t => here(t) || free(t.x, t.y)));
      if (!rows.length) return false;
      const near = row => Math.min(...row.map(t => cheb(t, r.p))), row = rows.sort((p, q) => Math.abs(near(p) - 2) - Math.abs(near(q) - 2))[0], him = pick([0, 1, 2]);
      r.warn = r.warn.filter(w => w.by !== b); r.monsters.splice(r.monsters.indexOf(b), 1);
      r.extras = row.map((t, i) => i === him ? { x: b.x, y: b.y, cell: S.fence, color: b.def.color, slides: true, say: "They won't stand still for you." } : { x: t.x, y: t.y, cell: 'px:arhood', color: '#a890b8', slides: true, say: "They won't stand still for you." });
      glide([[r.extras[him], row[him]]]); puff(row.filter((t, i) => i !== him).map(t => at(t.x, t.y)));
      r.arena.hoods = { swaps: b.halved ? a().swaps + 1 : a().swaps, him, pick: 0 }; b.n = 0;
      log(`Smoke. ${The(b)} stops ${['on the left', 'in the middle', 'on the right'][him]}, tips his hat, and pulls his hood up.`, 'bad'); tell('Keep your eye on him');
      return true;
    },
    tick(b) {
      const r = R(), h = r.arena.hoods; if (!h) return;
      if (h.pick) {
        if (--h.pick > 0) { tell(`Which one is he? ${h.pick} more`, h.pick === 1); return; }
        this.reveal(b); const to = [...DIRS].map(([dx, dy]) => ({ x: r.p.x + dx, y: r.p.y + dy })).find(t => free(t.x, t.y)); if (to) jump(b, to);
        log("Too slow. He's behind you.", 'bad'); punish(b, a().big, 'knife', 'He gets you in the back'); tell('Throwing whatever he has');
        return;
      }
      const [i, j] = pick([[0, 1], [1, 2], [0, 2]]);
      if (--h.swaps <= 0) { // the last one: now they'll stand still
        const l = r.extras; r.extras = null;
        h.list = l.map((e, k) => { if (k !== h.him) return still('Empty Hood', e, 1, 'px:arhood', '#a890b8', 'hood'); Object.assign(b, { x: e.x, y: e.y, cell: 'px:arhood', was: b.def }); b.def = { ...b.def, color: '#a890b8' }; r.monsters.push(b); return b; });
        r.monsters.sort(() => Math.random() - 0.5); h.pick = a().pick;
      } else for (const e of r.extras) Object.assign(e, { cell: 'px:arhood', color: '#a890b8' });
      const l = h.list || r.extras, [p, q] = [l[i], l[j]].map(o => ({ x: o.x, y: o.y }));
      glide([[l[i], q, 0.8], [l[j], p, 0.8]], b.halved ? 420 : 560);
      log('Two of them swap.'); tell(h.pick ? `Which one is he? ${h.pick} more` : 'Keep your eye on him');
    },
    reveal(b) {
      const r = R(); r.arena.hoods = null; b.cell = null; b.def = b.was || b.def; b.n = 0;
      const gone = r.monsters.filter(m => m.role === 'hood'); if (gone.length) puff(gone.map(m => at(m.x, m.y)));
      r.monsters = r.monsters.filter(m => m.role !== 'hood');
    },
    hurt(b) { if (b.act && R().arena.hoods?.pick && !R().arena.theirs && b.hp > 0) { this.reveal(b); openUp(b, a().open, "That's him! He goes over backwards."); cheer(true); tell('Off balance'); } },
    // The wrong one, and that's the round gone.
    gone(m) {
      const r = R(), b = r.arena.boss; if (m.role !== 'hood' || !r.arena.hoods) return;
      emit(m, 'empty', '#c8b8d8'); this.reveal(b); punish(b, a().wrong, 'knives', 'Nobody in there but knives, and they get you');
      if (r.over) return;
      const to = pick(tilesWhere((x, y) => free(x, y) && cheb({ x, y }, r.p) >= 3).map(i => ({ x: i % r.map.w, y: Math.floor(i / r.map.w) }))); if (to) jump(b, to);
      log(`${The(b)} was in the other one. He tips his hat to you.`, 'bad'); tell('Throwing whatever he has');
    },
    state(b) { const h = R().arena.hoods; return !h ? '' : h.pick ? 'One of these is him. Hit the right one.' : "He's one of the three. Watch where he goes."; },
    half() { log('"Too easy? All right." The Fence rolls up his sleeves.', 'bad'); },
  },
  // He's armored all over. The floor vents go off one after another, round the ring, and he never looks down.
  forgemaster: {
    start(b) { b.k = 0; this.glow(b); tell('Coming after you'); },
    glow(b) {
      const r = R(), V = ['a', 'b', 'c', 'd'], on = b.halved ? [V[b.k % 4], V[(b.k + 2) % 4]] : [V[b.k % 4]]; b.k++;
      for (const v of on) mark(b, r.map.spots[v].map(t => at(t.x, t.y)), a().glow, { vent: true, share: a().vent, noun: 'fire', hits: 'Fire comes up through the floor at you', color: '#ff8a3a' });
    },
    turn(b, rooted) {
      const r = R(), every = b.halved ? a().quick : a().every;
      if (b.n >= every && cheb(b, r.p) <= 1) {
        b.n = 0; mark(b, square(b, 1), 1, { wind: true, share: a().big, noun: 'hammer', hits: 'The hammer comes down on you' });
        log('The Forgemaster swings his hammer up.', 'bad'); tell('Swinging the hammer', true);
        return;
      }
      if (!poke(b) && !rooted) walk(b);
      tell(b.n < every ? `Hammer in ${every - b.n + 1}` : 'Hammer next');
    },
    land(b, w) {
      const r = R(); if (!w.vent) return;
      if (w.tiles.includes(at(b.x, b.y)) && !b.open) { openUp(b, a().open, 'The floor goes up right under him.'); cheer(true); tell('Off balance'); }
      if (!r.warn.some(o => o.vent)) this.glow(b);
    },
    half() { company('firebeetle', 2, 'Two vents at once now, and two Fire Beetles crawl out of them.'); },
  },
  // His company marches across the ring in a line, one row at a time, and there's always a gap in it. He stops to salute them.
  marshal: {
    start(b) { b.k = 0; b.n = a().every - 2; tell('Coming for you'); },
    turn(b, rooted) {
      const r = R(), every = b.halved ? a().quick : a().every;
      if (b.n >= every && !r.arena.ranks?.length) { b.n = 0; this.form(b); }
      if (!poke(b) && !rooted) walk(b);
      tell(r.arena.ranks?.length ? 'The company marches' : every - b.n > 0 ? `Parade in ${every - b.n + 1}` : 'Parade next');
    },
    // A line forms up outside the ring, on the side farther from you. The gap's never where you are, and never too far to reach.
    form(b, after) {
      const r = R(), g = r.map.ring, down = after ? after.dir > 0 : r.p.y - g.y >= g.h / 2, y = down ? g.y - 1 : g.y + g.h, far = Math.abs(r.p.y - y);
      const cols = [...Array(g.w - 1).keys()].map(c => c + g.x), off = c => Math.min(Math.abs(r.p.x - c), Math.abs(r.p.x - c - 1));
      const ok = cols.filter(c => after ? Math.abs(c - after.gap) <= 3 && c !== after.gap : off(c) >= 1 && off(c) <= Math.min(5, far)), gap = pick(ok.length ? ok : cols);
      const rank = { y, dir: down ? 1 : -1, gap, steps: 0, men: [] };
      for (let x = g.x; x < g.x + g.w; x++) if (x !== gap && x !== gap + 1) rank.men.push({ x, y, cell: D.sprites.monsters.knight, color: '#a0a4b0', slides: true, say: "They don't stop for anybody." });
      (r.arena.ranks ||= []).push(rank); this.fall(); this.next(b, rank, 2);
      log(after ? 'And another line behind it.' : `A line of knights forms up along the ${down ? 'top' : 'bottom'}.`, 'bad');
    },
    fall() { R().extras = (R().arena.ranks || []).flatMap(k => k.men); if (!R().extras.length) R().extras = null; },
    next(b, rank, t) {
      const g = R().map.ring, y = rank.y + rank.dir;
      if (y < g.y || y >= g.y + g.h) { R().arena.ranks = R().arena.ranks.filter(k => k !== rank); this.fall(); return; }
      mark(b, tilesWhere((x, yy) => yy === y && x !== rank.gap && x !== rank.gap + 1 && !(b.x === x && b.y === y)), t, { rank, share: a().big, noun: 'company', hits: 'The company marches right over you', color: '#c8c0b0' });
    },
    land(b, w, caught) {
      const r = R(), k = w.rank; if (!k) return;
      k.y += k.dir; k.steps++;
      for (const m of k.men) m.off = false;
      glide(k.men.map(m => [m, { x: m.x, y: k.y }]), 170);
      for (const m of k.men) m.off = (r.p.x === m.x && r.p.y === m.y) || !!monAt(m.x, m.y) || !!allyAt(m.x, m.y);
      if (caught) { k.hit = true; if (b.open) { b.open = null; b.n = 1; log("He's laughing too hard to salute.", 'bad'); } }
      if (k.y === b.y && !b.open && !k.hit) { openUp(b, a().open, 'He stops dead and salutes as they go by.'); cheer(); tell('Saluting'); }
      this.next(b, k, 1);
      if (b.halved && k.steps === 4 && !k.second) { k.second = true; this.form(b, k); r.arena.ranks.at(-1).second = true; }
    },
    state(b) { const k = R().arena.ranks; return !k?.length ? '' : k[0].hit ? "They've been over you once. He's laughing too hard to salute." : "There's a gap in the line. He'll salute as it passes him."; },
    half() { log('"Double file!" The Marshal wants two lines now.', 'bad'); },
  },
  // She never moves. The drowned wade in to her from the edge, and every one that gets there makes her better.
  miremother: {
    start(b) { b.k = 0; this.wave(b); },
    wave(b) {
      const r = R(), g = r.map.ring, n = b.halved ? a().more : a().wave, turn = Math.random() * Math.PI * 2, mid = { x: b.x, y: b.y };
      const edge = tilesWhere((x, y) => x === g.x || y === g.y || x === g.x + g.w - 1 || y === g.y + g.h - 1).map(i => ({ x: i % r.map.w, y: Math.floor(i / r.map.w) }));
      r.arena.wave = { left: n, got: 0 };
      for (let i = 0; i < n; i++) {
        const t = turn + (i - (n - 1) / 2) * a().spread, want = { x: mid.x + Math.cos(t) * 6, y: mid.y + Math.sin(t) * 6 };
        const to = edge.filter(e => free(e.x, e.y)).sort((p, q) => Math.hypot(p.x - want.x, p.y - want.y) - Math.hypot(q.x - want.x, q.y - want.y))[0]; if (!to) { r.arena.wave.left--; continue; }
        const hp = Math.max(1, Math.round(b.def.hp / a().hp * a().drowned)), m = still('Drowned', to, hp, null, D.monsters.drowned.color, 'drowned'); m.def.tags = D.monsters.drowned.tags;
      }
      b.n = 0; log(`${n} of the drowned wade in, heading for her.`, 'bad'); tell('Calling the drowned to her');
    },
    role(m, rooted) {
      const r = R(), b = r.arena.boss;
      if (m.role !== 'drowned') return;
      if (cheb(m, b) <= 1) { // home
        r.monsters.splice(r.monsters.indexOf(m), 1);
        const h = Math.min(b.def.hp - b.hp, Math.round(b.def.hp * a().mend)); b.hp += h; r.arena.wave.got++;
        emit(b, h > 0 ? `+${h}` : 'fed', '#7ee07a'); log(`One of the drowned gets to her${h > 0 ? `, and she heals ${h}` : ''}.`, 'bad'); this.done(b);
        return;
      }
      if ((m.t = (m.t || 0) + 1) % 2 || rooted) return;
      walk(m, (x, y) => free(x, y) && cheb({ x, y }, b) <= 1);
    },
    gone(m) { if (m.role === 'drowned') this.done(R().arena.boss); },
    done(b) {
      const w = R().arena.wave; if (--w.left > 0) return;
      b.n = 0;
      if (!w.got && b.hp > 0) { openUp(b, a().open, "None of them got to her. She puts her head back and wails."); cheer(true); tell('Wailing'); }
    },
    turn(b) {
      const r = R(), left = r.arena.wave.left > 0; b.k++;
      if (!left && b.n >= a().every) { this.wave(b); return; }
      if (b.k % a().bubble === 0) { mark(b, square(r.p, 1), 2, { share: a().big, noun: 'mud', hits: 'The mud boils up under you', color: '#9ab060' }); log('The mud starts to bubble under you.', 'bad'); }
      else if (cheb(b, r.p) <= 1 || b.k % 2) poke(b);
      tell(left ? `${r.arena.wave.left} on their way to her` : a().every - b.n > 0 ? `More of them in ${a().every - b.n + 1}` : 'More of them next');
    },
    state() { const w = R().arena.wave; return w?.left > 0 ? `${w.left} of the drowned still going to her${w.got ? '' : '. Stop them all'}` : ''; },
    half() { log('The water comes up. There are more of them out there now.', 'bad'); },
  },
  // Nothing gets through the storm round it. It doesn't walk, it blinks, and it calls lightning down on wherever you're standing. It
  // stays put while it does that, so have it next to you, then get out from under.
  warden: {
    start() { tell('Watching you from inside the storm'); },
    turn(b) {
      const r = R(), every = b.halved ? a().quick : a().every;
      if (b.n >= every) { b.n = 0; b.again = b.halved; this.call(b); return; }
      if (cheb(b, r.p) <= 1 && !(b.blinkT > r.arena.turns) && this.blink(b)) b.blinkT = r.arena.turns + every;
      else poke(b);
      tell(every - b.n > 1 ? `Lightning in ${every - b.n}` : 'Lightning next');
    },
    call(b) {
      mark(b, square(R().p, 1), 2, { wind: true, share: a().big, noun: 'lightning', hits: 'The lightning finds you', color: '#a8c8ff' });
      log(`${The(b)} holds up a hand, and the sky goes white over your head.`, 'bad'); tell('Calling lightning down on you', true);
    },
    blink(b) {
      const r = R(), far = tilesWhere((x, y) => free(x, y) && cheb({ x, y }, r.p) === 3).map(i => ({ x: i % r.map.w, y: Math.floor(i / r.map.w) })), to = pick(far); if (!to) return false;
      r.beat++; emit({ x: b.x, y: b.y }, 'blink', '#a8c0ff'); [b.x, b.y] = [to.x, to.y]; log(`${The(b)} isn't there any more.`);
      return true;
    },
    land(b, w) {
      if (!w.wind) return;
      if (w.tiles.includes(at(b.x, b.y))) { openUp(b, a().open, 'It comes down on both of you, and the storm goes out.'); cheer(true); tell('The storm is down'); return; }
      if (b.again) { b.again = false; this.call(b); return; }
      tell('Watching you from inside the storm');
    },
    half() { company('stormling', 2, 'It calls it down twice now, and two Storm Elementals drop out of the clouds.'); },
  },
  // Far too quick to hit. It keeps away, lowers its head and charges, right through you to whatever's behind. If that's a pillar of ice, it stops there.
  whitestag: {
    start() { this.grow(); tell('Circling'); },
    // The ice comes back once most of it's broken.
    grow() {
      const r = R(), m = r.map, spots = (m.spots.I || []).filter(t => !m.props.some(([x, y]) => x === t.x && y === t.y) && free(t.x, t.y) && cheb(t, r.p) > 0);
      for (const t of spots) { m.t[at(t.x, t.y)] = WALL; m.props.push([t.x, t.y]); }
      if (spots.length) puff(spots.map(t => at(t.x, t.y)), '#a8d8f0');
    },
    melt(t) { const m = R().map, i = m.props.findIndex(([x, y]) => x === t.x && y === t.y); if (i >= 0) { m.props.splice(i, 1); m.t[at(t.x, t.y)] = FLOOR; puff([at(t.x, t.y)], '#a8d8f0'); } },
    turn(b, rooted) {
      const r = R(), every = b.halved ? a().quick : a().every;
      if (b.n >= every && !rooted && cheb(b, r.p) >= 2 && this.aim(b)) { b.n = 0; b.again = b.halved; return; }
      if (cheb(b, r.p) <= 1) poke(b);
      if (r.over || rooted) return;
      const to = pick(tilesWhere((x, y) => { const d = cheb({ x, y }, r.p), k = cheb({ x, y }, b); return free(x, y) && d >= 3 && d <= 5 && k >= 1 && k <= 3 && clearShot(b, { x, y }); }).map(i => ({ x: i % r.map.w, y: Math.floor(i / r.map.w) })));
      if (to) jump(b, to, 260);
      tell(every - b.n > 1 ? `Charge in ${every - b.n}` : 'Charge next');
    },
    // Straight through where you're standing, on to the first solid thing.
    aim(b) {
      const r = R(), dx = r.p.x - b.x, dy = r.p.y - b.y, n = Math.max(Math.abs(dx), Math.abs(dy)), run = []; let stop = null;
      for (let k = 1; k < 30; k++) { const x = b.x + Math.round(dx * k / n), y = b.y + Math.round(dy * k / n); if (!inRing(x, y)) break; if (solid(x, y)) { stop = { x, y }; break; } run.push(at(x, y)); }
      if (!run.includes(at(r.p.x, r.p.y))) return false; // there's a pillar in the way
      mark(b, run, 1, { wind: true, charge: true, crash: stop, share: a().big, noun: 'charge', hits: 'It goes straight through you', color: '#d8ecff' });
      log(`${The(b)} lowers ${a().them === 'him' ? 'his' : 'its'} head.`, 'bad'); tell('Charging', true);
      return true;
    },
    land(b, w) {
      const r = R(), end = [...w.tiles].reverse().map(i => ({ x: i % r.map.w, y: Math.floor(i / r.map.w) })).find(t => free(t.x, t.y));
      if (end) jump(b, end, 160);
      if (w.crash) { this.melt(w.crash); openUp(b, a().open, 'Headfirst into the ice. That rang.'); cheer(true); tell('Seeing stars'); if (r.map.props.length <= 1) { this.grow(); log('More ice comes up out of the ground.'); } return; }
      if (b.again && !r.over && cheb(b, r.p) >= 2) { b.again = false; if (this.aim(b)) return; }
      tell('Circling');
    },
    stopped() { tell('Circling'); },
    half() { company('frostwolf', 3, 'It throws its head back, and three Frost Wolves come over the fence. It charges twice in a row now.'); },
  },
  // He's ready for whatever hit him last. Surprise him enough times running and he drops his keys. Meanwhile he locks things up.
  keeper: {
    start(b) { Object.assign(R().arena, { streak: 0, shut: 0, sealed: null }); b.ready = null; tell('Looking you over'); },
    hurt(b, d) { if (b.act && R().using && !b.open) R().arena.now = R().using; },
    word(id) { return id === 'attack' ? 'your weapon' : G.stats.abilities.find(x => x.id === id)?.name || 'that'; },
    // What you hit him with this turn: something new is a surprise, the same thing again isn't.
    tick(b) {
      const sh = R().arena, now = sh.now; sh.now = null; if (!now || b.open) return;
      if (now === b.ready) { sh.streak = 0; emit(b, 'ready for it', '#c8b890'); log(`He was ready for ${this.word(now)}.`, 'bad'); }
      else { sh.streak++; emit(b, `surprise ${sh.streak}`, '#ffe680'); }
      b.ready = now;
      if (sh.streak >= a().need) { sh.streak = 0; b.ready = null; openUp(b, a().open, "He can't keep up with you, and he drops his keys."); cheer(true); tell('Looking for his keys'); }
    },
    turn(b, rooted) {
      const r = R(), every = b.halved ? a().quick : a().every, wall = 1 - (r.arena.shut + 1) / 3;
      if (b.hp <= b.def.hp * wall && r.arena.shut < 2) { this.close(b); return; }
      if (b.n >= every) {
        b.n = 0; b.k = (b.k || 0) + 1;
        if (b.k % 2 && this.lock(b)) return;
        mark(b, tilesWhere((x, y) => (x === r.p.x || y === r.p.y) && !(x === b.x && y === b.y)), b.halved ? 1 : 2, { share: a().big, noun: 'keys', hits: 'A ring of keys the size of a cartwheel gets you', color: '#e0c060' });
        log('He throws his keys, and they go every way at once.', 'bad'); tell('Throwing the keys', true);
        return;
      }
      if (!poke(b) && !rooted) walk(b);
      { const w = (b.k || 0) % 2 ? 'Keys' : 'Lock'; tell(every - b.n > 1 ? `${w} in ${every - b.n}` : `${w} next`); }
    },
    // One of your abilities, for a few turns, as long as you've another that does damage.
    lock() {
      const r = R(), bar = barAbilities(G.save, G.stats).filter(x => x && !x.locked && !(r.cds[x.id] > a().lock)); if (bar.length < 2) return false;
      const x = pick(bar); r.cds[x.id] = a().lock + 1; r.arena.sealed = x.id;
      log(`He turns a key in the air, and ${x.name} is locked for ${a().lock} turns.`, 'bad'); emit(null, `${x.name} locked`, '#e0c060'); tell(`Locked ${x.name}`);
      return true;
    },
    // The outside of the ring shuts, for good.
    close(b) {
      const r = R(), g = r.map.ring, k = r.arena.shut++, edge = tilesWhere((x, y) => Math.min(x - g.x, y - g.y, g.x + g.w - 1 - x, g.y + g.h - 1 - y) === k);
      mark(b, edge, 3, { doors: true, share: a().big, noun: 'doors', hits: 'The doors shut on you', color: '#8a7a5a' });
      log('"Closing time." The doors all round the ring start to shut.', 'bad'); tell('Shutting the doors', true);
    },
    land(b, w) {
      const r = R(), m = r.map; if (!w.doors) return;
      const edge = new Set(w.tiles), pos = i => ({ x: i % m.w, y: Math.floor(i / m.w) });
      const inside = o => pick([...DIRS].map(([dx, dy]) => ({ x: o.x + dx, y: o.y + dy })).concat(tilesWhere((x, y) => !edge.has(at(x, y))).map(pos).sort((p, q) => cheb(p, o) - cheb(q, o)).slice(0, 1)).filter(t => inRing(t.x, t.y) && !edge.has(at(t.x, t.y)) && free(t.x, t.y)).slice(0, 1)) || spotNear(o, (x, y) => !edge.has(at(x, y)));
      for (const o of [r.p, ...r.monsters, ...onFoot(r)]) if (edge.has(at(o.x, o.y))) { const to = inside(o); if (to) [o.x, o.y] = [to.x, to.y]; } // pushed in
      for (const i of w.tiles) { m.t[i] = WALL; m.props.push([i % m.w, Math.floor(i / m.w)]); }
    },
    state(b) { const r = R(), n = r.arena.streak; return `Ready for ${b.ready ? this.word(b.ready) : 'nothing yet'}. Different hits in a row: ${n} of ${a().need}`; },
    half() { log('"I have seen every trick there is," he says, and rolls up his sleeves.', 'bad'); },
  },
  // Everyone else, a quarter of his Health at a time.
  patron: {
    start(b) { R().arena.part = -1; this.phase(b); },
    phase(b) {
      const r = R(), sh = r.arena, list = actDef(sh.id).as, k = Math.min(list.length - 1, Math.floor((1 - b.hp / b.def.hp) * list.length)); if (k <= sh.part) return false;
      const first = sh.part < 0, id = list[k], o = actDef(id), S = D.monsters[o.boss];
      if (sh.hoods) ACTS.fence.reveal(b);
      for (const [x, y] of r.map.props) r.map.t[at(x, y)] = FLOOR;
      r.map.props = []; r.warn = []; r.extras = null; r.monsters = r.monsters.filter(m => m === b);
      Object.assign(sh, { part: k, as: id });
      Object.assign(b, { id: o.boss, open: null, n: 0, again: false, halved: k >= list.length / 2, size: o.size || 1.5, take: a().guard ?? 1 });
      b.def = { ...b.def, damage: hitFor(a().hit), range: o.range, shot: o.shot || S.shot };
      puff(square(b, 1), '#f0d8ff');
      if (!first) { cheer(true); log(`"And who did you see then?" ${The(b)} turns round, and he's ${the({ def: S })}.`, 'big'); }
      else log(`He's ${the({ def: S })}. Near enough, anyway.`, 'big');
      ACTS[id].start?.(b);
      return !first;
    },
  },
};
export const hasAct = id => !!ACTS[id];
