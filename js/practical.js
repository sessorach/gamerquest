// The Practical (design/PRACTICAL.md): one-room puzzles, three for each class, and how you earn its last ability. The lesson lends you
// the class, the numbers and the bar, there's no luck in it (rng.js), and nothing in it touches your save until you pass.
// The rooms and the words are in data/practical.json, and tools/practical.mjs checks every one can be done. arena.js calls the
// hooks at the bottom, since a lesson runs on the Showground's terms: by hand, no potions, nothing to lose. No DOM here.
import { D } from './data.js';
import { G, beginRun, spawnMonster, updateFov, endRun, kitFloor, classLevel, classXpFor, xpFor, log, emit, wait, computeStats } from './game.js';
import { WALL, FLOOR } from './map.js';
import { fairDice } from './rng.js';
import { newSave, writeSave } from './save.js';

const P = () => D.practical, R = () => G.run, here = () => G.run?.arena?.lesson ? G.run.arena : null;
let mine = null; // your own save, while you're using the lent one

// The next throw on the lesson's list, for whatever throws dice. Past the end of it, they land in the middle.
fairDice(roll => { const L = here(); if (!L) return false; if (!roll) return true; const t = lessonOf(L.cls, L.n).throws; return t && L.thrown < t.length ? t[L.thrown++] : 0.5; });

// ---- what's open, and what you've passed ----

export const lessonsOf = cls => P().classes[cls]?.lessons || [];
export const lessonOf = (cls, n) => lessonsOf(cls)[n];
export const lessonLevel = n => P().levels[n];
export const lessonOpen = (s, cls, n) => s.unlocked.includes(cls) && !!lessonOf(cls, n) && classLevel(s, cls) >= lessonLevel(n);
export const passed = (s, cls, n) => !!s.practical?.[cls]?.[n];
export const starsOf = (s, cls) => lessonsOf(cls).filter((_, n) => passed(s, cls, n)).length;
export const lastAbility = cls => D.classes[cls].abilities.find(a => a.quest);
// Lessons you could sit right now and haven't passed.
export const lessonsDue = (s, cls) => lessonsOf(cls).filter((_, n) => lessonOpen(s, cls, n) && !passed(s, cls, n)).length;

// ---- a lesson ----

const PAD = 2;
export function startLesson(cls, n) {
  const l = lessonOf(cls, n), C = P().classes[cls];
  mine ||= G.save; past = [];
  const s = newSave();
  Object.assign(s, { name: mine.name, look: mine.look, totalXp: xpFor(P().lent.level), active: [cls], unlocked: [cls], xp: { adventurer: 0, [cls]: classXpFor(cls, P().lent.level) },
    bar: [...l.bar], barSeen: ['adventurer', cls].flatMap(c => D.classes[c].abilities.map(a => a.id)), equip: {}, lent: { ...P().lent, ...C.lent, ...l.lent } });
  if (l.bow) s.equip = { weapon: { uid: 1, base: 'bow', slot: 'weapon', name: 'Practice Bow', rarity: 'common', ilvl: 1, damage: [1, 1], stats: {} } };
  G.save = s;
  const rows = l.room, w = rows[0].length + 2 * PAD, h = rows.length + 2 * PAD, t = new Uint8Array(w * h).fill(WALL), foes = []; let start, goal = null;
  rows.forEach((row, y) => [...row].forEach((c, x) => {
    const p = { x: x + PAD, y: y + PAD }; if (c !== '#') t[p.y * w + p.x] = FLOOR;
    if (c === '@') start = p; else if (c === 'X') goal = p; else if (/[a-z]/.test(c)) foes.push([c, p]);
  }));
  beginRun('warren', { name: 'The Practical', levels: [1, 1], floors: [{ monsters: 0, spawn: {} }], size: [w, h] }, {
    hard: 0, modes: [], pack: { ...l.potions }, home: {}, freePots: 0, objective: null, questFloor: {}, once: {}, warn: [],
    map: { w, h, t, start, end: start, rooms: [], ring: { x: PAD, y: PAD, w: rows[0].length, h: rows.length }, spots: {}, props: [] },
    seen: new Uint8Array(w * h).fill(l.fog ? 0 : 1), vis: new Uint8Array(w * h).fill(1), p: { ...start }, monsters: [], items: [], stairs: null, portal: null,
    arena: { id: 'practical', lesson: true, cls, n, lvl: 1, fog: !!l.fog, turns: 0, limit: l.turns, thrown: 0, goal, won: false, fallen: [], cheers: 0 },
  });
  const r = R();
  for (const [c, p] of foes.sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0)) {
    const base = P().foes[l.who[c].id], f = { ...base, ...l.who[c], id: base.id }, m = spawnMonster(f.id, p.x, p.y), d = D.monsters[f.id];
    m.def = { name: f.name || d.name, color: d.color, glyph: d.glyph, lvl: 1, xp: 0, hp: f.hp, damage: [f.hit, f.hit], armor: 0, ...(f.range ? { range: f.range, shot: f.shot || d.shot || 'arrow' } : {}) };
    Object.assign(m, { hp: f.now ?? f.hp, tag: c, awake: true });
  }
  if (l.hp) r.hp = l.hp;
  if (l.mana != null) r.mana = l.mana;
  if (l.guard) r.ward = l.guard;
  for (const [x, y] of l.corpses || []) (r.corpses ||= []).push({ x: x + PAD, y: y + PAD, turns: 25 });
  kitFloor(); updateFov();
  if (l.coins != null) r.coins = l.coins;
  r.fx = []; r.manaThisTurn = 0;
}
export const inLesson = () => !!here();
// Back to your own save. Everywhere you can end up after a lesson goes through town, which calls this first.
export function handBack() { past = []; if (mine) { G.save = mine; mine = null; } }
export const ownSave = () => mine || G.save;

// ---- the goal ----

const left = tags => R().monsters.filter(m => m.tag && (tags === 'all' || tags.includes(m.tag))).length;
const CHECKS = {
  beat: v => !left(v),
  keep: v => left(v) === new Set(v).size, // these have to be standing at the end
  at: () => { const r = R(), g = r.arena.goal; return r.p.x === g.x && r.p.y === g.y; },
  rooted: v => R().monsters.filter(m => m.root > 0).length >= v,
  dazed: v => R().monsters.filter(m => m.stun > 0 || m.goosed > 0).length >= v,
  burning: v => R().monsters.filter(m => m.burn).length >= v,
  allies: v => (R().allies || []).filter(a => !a.fly && !a.block).length >= v,
  guard: v => (R().ward || 0) >= v,
  mana: v => R().mana >= v,
  hp: v => R().hp >= v,
  tab: () => !R().tab?.length,
};
export const goalMet = () => Object.entries(lessonOf(here().cls, here().n).goal).every(([k, v]) => CHECKS[k](v));

// ---- what they're about to do ----

// Plays the next turn on a copy, as if you'd waited, so what's drawn on the floor is what will happen.
// { moves: [[from, to]], hits: [[from, to]], hurt: how much Health it'd cost you, fall }
export function preview() {
  const live = R(), n = live.monsters.length, was = live.monsters.map(m => ({ x: m.x, y: m.y })), beast = G.save.beast;
  const c = G.run = snap(live); c.sim = true; c.fx = []; const list = [...c.monsters];
  wait();
  const at = p => ({ x: p.x, y: p.y }), moves = [], hits = [];
  for (let i = 0; i < n; i++) if (c.monsters.includes(list[i]) && (list[i].x !== was[i].x || list[i].y !== was[i].y)) moves.push([was[i], at(list[i])]);
  for (const f of c.fx) if (f.lunge && list.includes(f.who)) hits.push([at(f.who), { x: f.who.x + f.lunge[0], y: f.who.y + f.lunge[1] }]);
    else if (f.shot && list.some(m => m.x === f.from.x && m.y === f.from.y)) hits.push([f.from, f.to]);
  G.run = live; G.save.beast = beast;
  return { moves, hits, hurt: live.hp - c.hp, fall: c.hp <= 0 };
}
// A copy of the run to try things on, or to go back to. The room never changes, so that's shared.
export function snap(r = R()) {
  const done = new Map(), out = {};
  const copy = v => {
    if (v === null || typeof v !== 'object') return v;
    if (done.has(v)) return done.get(v); // the same monster twice stays the same monster
    let c; if (Array.isArray(v)) { c = []; done.set(v, c); for (const x of v) c.push(copy(x)); }
    else if (ArrayBuffer.isView(v)) { c = v.slice(); done.set(v, c); }
    else { c = {}; done.set(v, c); for (const k in v) c[k] = k === 'def' ? v[k] : copy(v[k]); }
    return c;
  };
  for (const k in r) out[k] = k === 'map' || k === 'dungeon' || k === 'startEquip' ? r[k] : k === 'log' ? [...r[k]] : k === 'fx' ? [] : copy(r[k]);
  return out;
}

// ---- taking a turn back ----

let past = [];
export const canUndo = () => past.length > 0;
// Call it before you do something, and what it gives back afterwards. Something that didn't come to anything isn't kept.
const mark = r => JSON.stringify([r.arena.turns, r.mana, r.hp, r.ward, r.p, r.pack, r.cds, r.coins, r.song, r.kills]);
export const keepTurn = () => { const run = snap(), beast = G.save.beast; return () => { if (mark(run) !== mark(G.run)) past.push({ run, beast }); }; };
export function undo() { const p = past.pop(); if (!p) return false; G.run = p.run; G.save.beast = p.beast; return true; }

// ---- the hooks arena.js and game.js call ----

export function lessonCheck() { const L = here(); if (L && !L.won && goalMet()) L.won = true; return !!L?.won; }
// After everyone's moved.
export function lessonTick() {
  if (lessonCheck()) { endRun('victory'); return; }
  const L = here(); if (L.turns >= L.limit) { L.late = true; endRun('late'); }
}
// Only passing changes anything on your own save: the star, and the ability with the last of them.
export function lessonEnd(kind) {
  const r = R(), L = r.arena; if (r.sim) return;
  L.end = { kind, save: ownSave() };
  if (kind === 'victory') {
    const s = ownSave(), a = lastAbility(L.cls), row = (s.practical ||= {})[L.cls] ||= [];
    L.end.first = !row[L.n]; row[L.n] = 1;
    if (starsOf(s, L.cls) === lessonsOf(L.cls).length && a && !s.qabilities.includes(a.id)) { s.qabilities.push(a.id); L.end.ability = a.name; }
    writeSave(s);
  }
  G.onEnd?.(kind);
}
