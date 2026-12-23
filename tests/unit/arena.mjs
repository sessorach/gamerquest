// The Showground: what's open and what it pays, that losing costs nothing, the rules every act shares, and each act's trick.
import { BUILDS, character } from '../../tools/walls.mjs';
import { fight } from '../../tools/arena.mjs';
import * as g from '../../js/game.js';
import * as ar from '../../js/arena.js';
import { D } from '../../js/data.js';
const { G } = g, ok = (n, c, x = '') => console.log(`${c ? 'ok' : 'FAIL'} ${n}${c ? '' : ' ' + x}`);
const begin = (id, o) => { const { s } = character('brawler', ar.actDef(id).dungeon, ar.actLevel(id), 0); G.save = s; ar.startAct(id, o); G.run.monsters.filter(m => !m.act && m.role !== 'root').forEach(m => { G.run.monsters.splice(G.run.monsters.indexOf(m), 1); }); return G.run; };
// The Miremother's next wave, brought forward (begin() clears the floor of company).
const ACTwave = (r, b) => { r.arena.wave = { left: 0, got: 0 }; b.n = 99; g.wait(); };
const put = (o, x, y) => { o.x = x; o.y = y; };
const w = () => G.run.map.w, at = (x, y) => y * w() + x;

// ---- what's open and what it pays ----
{ const s = { clears: {}, supplies: {}, gold: 0, totalXp: 0 };
  ok('shut until the Grove is cleared', !ar.showOpen(s)); s.clears.grove = 1; ok('open after the Grove', ar.showOpen(s));
  ok('an act opens with its dungeon', !ar.actOpen(s, 'chief') && ar.actOpen({ clears: { warren: 1 } }, 'chief'));
  const pay = ar.actDef('chief').pay, first = ar.payFor(s, 'chief');
  ok('the first win pays double', first.supply === pay.supply * 2 && first.gold === pay.gold * 2, JSON.stringify(first));
  ok('not getting caught pays a quarter more', ar.payFor(s, 'chief', { clean: true }).gold === Math.round(pay.gold * 2.5));
  ar.arenaOf(s).wins.chief = 1; s.arena.purse.chief = 0;
  ok('an empty purse pays a quarter', ar.payFor(s, 'chief').gold === Math.round(pay.gold * 0.25), JSON.stringify(ar.payFor(s, 'chief')));
  ar.arenaTick(s, 15); ok('and fills as you clear floors', Math.abs(ar.purseOf(s, 'chief') - 0.5) < 0.01);
  ok('with a word when it is full', ar.arenaTick(s, 15).length === 1 && ar.purseOf(s, 'chief') === 1 && ar.arenaTick(s, 15).length === 0);
  ok('no tall story until you are past it', !ar.tallOpen(s, 'chief')); s.totalXp = 1e12; ok('then there is', ar.tallOpen(s, 'chief') && ar.tallLevel(s) === 102, ar.tallLevel(s)); }

// ---- every act is all there ----
for (const id of ar.actIds()) { const a = ar.actDef(id);
  ok(`${id} has a script`, ar.hasAct(id)); ok(`${id} has its words`, a.name && a.patter && a.clue && a.hint);
  ok(`${id}'s boss and dungeon are real`, D.monsters[a.boss]?.boss && D.dungeons[a.dungeon] && a.level >= 1 && a.level <= 100);
  ok(`${id}'s ring is 9 by 9, with you and the boss in it`, a.ring.length === 9 && a.ring.every(r => r.length === 9) && a.ring.join('').split('P').length === 2 && a.ring.join('').split('B').length === 2);
  ok(`${id}'s props have a sprite`, !a.ring.join('').includes('#') || (D.arena.props[a.prop] && D.pixels.sprites[D.arena.props[a.prop][0].slice(3)])); }

// ---- a tall story's the second half, with less Health ----
{ const r = begin('marshal'), hp = r.arena.boss.def.hp, lvl = r.arena.lvl; ok('an act starts with the first half', !r.arena.boss.halved); r.arena.boss.n = 0; g.wait(); ok('and stays there', !r.arena.boss.halved);
  const t = begin('marshal', { tall: true }); g.wait(); ok('a tall story starts with the second', t.arena.boss.halved && t.arena.boss.hp > t.arena.boss.def.hp / 2);
  const p = begin('patron', { tall: true }); for (let i = 0; i < 3; i++) g.wait(); ok('the Patron still goes through everybody', !p.arena.boss.halved, p.arena.boss.def?.name); }

// ---- losing costs nothing, and nor does walking out ----
{ let ended = null; G.onEnd = k => { ended = k; };
  const r = begin('chief'), s = G.save, was = JSON.stringify([s.gold, s.totalXp, s.xp, s.supplies, s.inventory, s.potions, s.clears]);
  ok('you start in full health with no potions', r.hp === G.stats.maxHp && !g.usePotion('health'));
  r.hp = 1; r.arena.boss.def.damage = [999, 999]; put(r.p, r.arena.boss.x + 1, r.arena.boss.y); for (let i = 0; i < 30 && !r.over; i++) g.wait();
  ok('losing is losing', ended === 'death' && r.over); ok('and costs nothing', JSON.stringify([s.gold, s.totalXp, s.xp, s.supplies, s.inventory, s.potions, s.clears]) === was);
  ok('it counts as a try', ar.triesOf(s, 'chief') === 1 && !ar.winsOf(s, 'chief'));
  begin('chief'); ar.leaveAct(); ok('you can walk out', ended === 'left'); G.onEnd = () => {}; }

// ---- the shared rules, on the Chief ----
{ const r = begin('chief'), b = r.arena.boss; put(b, 8, 8); put(r.p, 8, 9); b.n = 9; G.stats.maxHp = r.hp = 9999; g.wait();
  const k = r.warn[0]; ok('the club is marked before it lands', k && k.t === 1 && k.tiles.includes(at(8, 9)) && k.tiles.includes(at(8, 10)), JSON.stringify(k?.tiles));
  ok('it covers two tiles out in front', k.tiles.includes(at(7, 9)) && k.tiles.includes(at(9, 10))); ok('and not his sides', !k.tiles.includes(at(9, 8)) && !k.tiles.includes(at(7, 8)));
  put(r.p, 9, 8); const cheers = r.arena.cheers; g.wait();
  ok('get out of the way and he is off balance', !!b.open && r.arena.cheers === cheers + 1 && r.arena.clean);
  const hp = b.hp; g.hurt(b, 100); const wide = hp - b.hp; b.open = null; const hp2 = b.hp; g.hurt(b, 100); const shut = hp2 - b.hp;
  ok('hits count for more off balance than on guard', wide > 160 && shut < 45, `${wide} ${shut}`); }
{ const r = begin('chief'), b = r.arena.boss; put(b, 8, 8); put(r.p, 8, 9); b.n = 9; G.stats.maxHp = r.hp = 9999; G.stats.dodge = 1; g.wait(); g.wait();
  ok('a mark that catches you always hits', r.hp < 9999 && !r.arena.clean && !b.open); }
{ const r = begin('chief'), b = r.arena.boss; put(b, 8, 8); put(r.p, 8, 9); b.n = 9; r.hp = 9999; g.wait(); b.stun = 1; g.wait(); ok('a stun stops it halfway', !r.warn.length && !b.open); }

// ---- the Captain: something solid in between ----
{ const r = begin('captain'), b = r.arena.boss; put(b, 8, 4); put(r.p, 8, 7); b.n = 9; b.hop = 9; r.hp = 9999; g.wait(); const k = r.warn[0];
  ok('he takes aim', k?.line && !k.blocked && k.t === 2, JSON.stringify(k)); put(r.p, 8, 10); g.wait(); ok('a wagon blocks the shot', r.warn[0]?.blocked); g.wait();
  ok('and he has to go and get his arrow', !!b.open && !!b.fetch && r.arena.clean); }
// ---- the Abbot: break the prayer ----
{ const r = begin('abbot'), b = r.arena.boss; put(b, 8, 8); put(r.p, 8, 9); r.hp = 9999; b.pray = 3; b.took = 0; b.take = 1; b.def.hp = b.hp = 9999;
  for (let i = 0; i < D.arena.acts.abbot.need; i++) { r.arena.theirs = false; g.hurt(b, 5); } ok('enough hits break the prayer', !!b.open && !b.pray); }
{ const r = begin('abbot'), b = r.arena.boss; put(b, 8, 5); put(r.p, 8, 12); r.hp = 9999; b.pray = 1; b.hp = Math.round(b.def.hp / 2) + 1; b.halved = true; r.arena.fallen = [{ id: 'skeleton', x: 6, y: 6 }, { id: 'skeleton', x: 7, y: 6 }]; const hp = b.hp; g.wait();
  ok('leave him to it and the dead get up', r.monsters.length === 3 && b.hp > hp && !r.arena.fallen.length, `${r.monsters.length} ${b.hp}`); }
// ---- the Heart: four roots ----
{ const r = begin('heartrot'), b = r.arena.boss, roots = r.monsters.filter(m => m.role === 'root'); ok('four roots', roots.length === 4);
  const hp = b.hp; g.hurt(b, 100); ok('it hardly feels a thing', hp - b.hp <= 16, hp - b.hp); r.hp = 9999; for (const m of roots) g.hurt(m, 9999); ok('cut them all and it opens', !!b.open);
  ok("no XP or loot in the ring", r.xp === 0 && !r.items.length && !r.gold, `${r.xp} ${r.items.length}`); }

// ---- the Fence: three hoods, and he's under the one you followed ----
const hoods = () => { const r = begin('fence'), b = r.arena.boss; G.stats.maxHp = r.hp = 9999; b.n = 99; g.wait(); return r; };
{ const r = hoods(), b = r.arena.boss; ok('into the smoke', r.extras?.length === 3 && !r.monsters.includes(b) && !!r.arena.hoods); const him = r.extras[r.arena.hoods.him]; ok('you see which one he is', him.cell !== 'px:arhood' && r.extras.filter(e => e.cell === 'px:arhood').length === 2);
  ok("they're in your way", r.extras.every(e => !g.walkable(e.x, e.y))); for (let i = 0; i < 9 && !r.arena.hoods.pick; i++) g.wait();
  ok('then three hoods stand still, all alike', r.monsters.length === 3 && r.monsters.every(m => m.cell === 'px:arhood' && m.def.color === b.def.color) && !r.extras); g.hurt(b, 5); ok('hit the right one and he is wide open', !!b.open && r.monsters.length === 1 && !b.cell && r.arena.clean); }
{ const r = hoods(), b = r.arena.boss; for (let i = 0; i < 9 && !r.arena.hoods.pick; i++) g.wait(); r.hp = 9999; g.hurt(r.monsters.find(m => m.role === 'hood'), 5); ok('hit an empty one and the round is over', !b.open && !r.arena.hoods && r.monsters.length === 1 && r.hp < 9999 && !r.arena.clean, `${r.monsters.length} ${r.hp}`); }
for (const kind of ['wolf', 'crow', 'treant']) { const r = hoods(), b = r.arena.boss; for (let i = 0; i < 9 && !r.arena.hoods.pick; i++) g.wait(); r.hp = 9999; const h = r.monsters.find(m => m.role === 'hood');
  r.allies = [{ uid: 901, id: kind, name: kind, from: 'x', x: h.x, y: h.y + 1, hp: 999, max: 999, dmg: [5, 5], armor: 0, turns: 50, ...(kind === 'crow' ? { fly: true, soften: 0.8 } : {}), ...(kind === 'treant' ? { sweep: true } : {}) }]; g.wait();
  ok(`a ${kind} leaves the picking to you`, !!r.arena.hoods?.pick && r.monsters.filter(m => m.role === 'hood').length === 2, String(r.log.at(-1)?.msg)); }
{ const r = hoods(), b = r.arena.boss; for (let i = 0; i < 9 && !r.arena.hoods.pick; i++) g.wait(); r.hp = 9999; for (let i = 0; i < D.arena.acts.fence.pick; i++) g.wait(); ok('take too long and he gets you', !r.arena.hoods && r.hp < 9999 && r.monsters.length === 1); }
// ---- the Forgemaster: a vent catches him ----
{ const r = begin('forgemaster'), b = r.arena.boss; r.hp = 9999; const v = r.warn.find(w => w.vent), t = r.map.spots.a[0]; ok('a vent glows from the start', !!v && v.tiles.length === 4); put(r.p, t.x - 1, t.y - 1); put(b, t.x, t.y); b.root = 99; b.n = 0; v.t = 1; g.wait(); ok('and it goes up under him', !!b.open && r.arena.clean); ok('then the next one glows', r.warn.some(w => w.vent && w.tiles.includes(at(r.map.spots.b[0].x, r.map.spots.b[0].y)))); }
// ---- the Marshal: the gap in the line ----
{ const r = begin('marshal'), b = r.arena.boss; put(b, 8, 8); put(r.p, 8, 9); b.root = 99; r.hp = 9999; b.n = 99; g.wait(); const k = r.arena.ranks?.[0]; ok('a line forms up on the far side', !!k && k.dir === -1 === (r.p.y - r.map.ring.y < 4.5) && k.men.length === 7, JSON.stringify(k?.gap));
  put(r.p, k.gap, 9); put(b, k.gap === 4 ? 6 : k.gap - 1, 9); for (let i = 0; i < 9 && !b.open; i++) { b.n = 0; g.wait(); } ok('stand in the gap and he salutes', !!b.open && r.arena.clean, `${r.hp}`); }
{ const r = begin('marshal'), b = r.arena.boss; put(b, 4, 4); put(r.p, 8, 9); b.root = 99; r.hp = 9999; b.n = 99; g.wait(); const k = r.arena.ranks[0]; put(r.p, k.gap > 8 ? 5 : 11, 9); for (let i = 0; i < 12 && r.arena.clean; i++) { b.n = 0; g.wait(); } ok("anywhere else and they're over you", !r.arena.clean && r.hp < 9999); }
// ---- the Miremother: stop the drowned ----
{ const r = begin('miremother'), b = r.arena.boss; r.hp = 9999; r.arena.boss.k = 0; ACTwave(r, b); for (const m of r.monsters.filter(m => m.role === 'drowned')) g.hurt(m, 9999); ok('stop them all and she wails', !!b.open); }
{ const r = begin('miremother'), b = r.arena.boss; r.hp = 9999; ACTwave(r, b); b.hp = Math.round(b.def.hp / 2) + 9; b.halved = true; const hp = b.hp, m = r.monsters.find(m => m.role === 'drowned'); put(m, b.x + 1, b.y); g.wait(); ok('one that gets there heals her', b.hp > hp && !r.monsters.includes(m)); g.hurt(r.monsters.find(m => m.role === 'drowned'), 9999); ok('and then there is no opening', !b.open); }

// ---- the Warden: caught in its own lightning ----
{ const r = begin('warden'), b = r.arena.boss; r.hp = 9999; put(b, 8, 8); put(r.p, 8, 9); b.blinkT = 999; b.n = 99; g.wait(); const w = r.warn.find(w => w.wind); ok('the lightning is marked where you stand', w?.tiles.length === 9 && w.tiles.includes(at(8, 8)));
  put(r.p, 8, 11); g.wait(); ok('it stays put while it calls it', b.x === 8 && b.y === 8); g.wait(); ok('and is caught in it', !!b.open && r.arena.clean); }
{ const r = begin('warden'), b = r.arena.boss; r.hp = 9999; put(b, 8, 5); put(r.p, 8, 11); b.n = 99; g.wait(); put(r.p, 4, 11); g.wait(); g.wait(); ok("too far off and it isn't", !b.open && r.arena.clean); }
{ const r = begin('warden'), b = r.arena.boss; r.hp = 9999; put(b, 8, 8); put(r.p, 8, 9); b.n = 0; g.wait(); ok('it blinks away from you', g.cheb(b, r.p) === 3); }
// ---- the White Stag: into the ice ----
{ const r = begin('whitestag'), b = r.arena.boss, [ix, iy] = r.map.props.find(([x, y]) => x === 8 && y === 8); r.hp = 9999; ok('there is ice in the ring', r.map.props.length === 5 && !g.walkable(ix, iy)); put(b, 8, 4); put(r.p, 8, 7); b.n = 99; g.wait(); ok('it lowers its head', !!r.warn[0]?.crash);
  put(r.p, 9, 7); g.wait(); ok('and goes headfirst into the ice', !!b.open && r.arena.clean && g.walkable(ix, iy) && b.y === 7, `${b.x},${b.y}`); }
{ const r = begin('whitestag'), b = r.arena.boss; r.hp = 9999; put(b, 4, 4); put(r.p, 4, 7); b.n = 99; g.wait(); put(r.p, 5, 7); g.wait(); ok('nothing behind you, nothing to hit', !b.open && r.map.props.length === 5); }
// ---- the Keeper: never the same thing twice ----
{ const r = begin('keeper'), b = r.arena.boss; r.hp = 9999; b.steady = 0; const hit = id => { r.using = id; g.hurt(b, 1); r.hp = 9999; b.n = 0; r.using = null; g.wait(); };
  hit('attack'); hit('attack'); ok('the same thing twice does not surprise him', r.arena.streak === 0 && b.ready === 'attack'); for (let i = 0; i < D.arena.acts.keeper.need; i++) hit(i % 2 ? 'attack' : 'strike'); ok('five surprises running and he drops his keys', !!b.open, `${r.arena.streak}`); }
{ const r = begin('keeper'), b = r.arena.boss; b.ready = 'attack'; const f = u => { const h = b.hp; r.using = u; g.hurt(b, 40); r.using = null; const d = h - b.hp; b.hp = h; return d; }; const same = f('attack'), other = f('strike'); ok('what he is ready for does a lot less', same < other / 2, `${same} ${other}`); }
{ const r = begin('keeper'), b = r.arena.boss; r.hp = 9999; put(r.p, 4, 12); put(b, 8, 8); b.hp = Math.floor(b.def.hp * 0.6); g.wait(); ok('the doors give you warning', r.warn.some(w => w.doors)); for (let i = 0; i < 3; i++) { r.hp = 9999; g.wait(); } ok('then the outside is shut, and nobody is stuck in it', r.map.props.length === 32 && g.walkable(r.p.x, r.p.y) && r.p.x > 4 && r.p.y < 12, `${r.map.props.length} ${r.p.x},${r.p.y}`); }
{ const r = begin('keeper'), b = r.arena.boss; r.hp = 9999; put(b, 8, 5); b.n = 99; b.k = 0; g.wait(); const id = r.arena.sealed; ok('he locks one of your abilities', id && r.cds[id] >= 4); }
// ---- the Patron: everyone else ----
{ const r = begin('patron'), b = r.arena.boss, seen = [r.arena.as]; r.hp = 9999; for (const k of [0.74, 0.49, 0.24]) { b.hp = Math.floor(b.def.hp * k); g.wait(); r.hp = 9999; seen.push(r.arena.as); ok(`he turns into ${r.arena.as}`, b.id === D.arena.acts[r.arena.as].boss && b.take === D.arena.acts[r.arena.as].guard && !b.open); } ok('four of the others, in order', seen.join() === D.arena.acts.patron.as.join(), seen.join()); ok('and he is still the Patron', b.def.name === D.monsters.patron.name && r.arena.id === 'patron'); }

// ---- and the trick works for a real character ----
// 'look' thinks a few turns ahead, the way somebody paying attention does: slower to run, and it's for the acts where the simple bot gets lost.
const LOOK = new Set(['abbot', 'miremother']);
for (const id of ar.actIds()) {
  // The fights are dice, and Heartrot's about two in three: six can come up short by luck, so a bad six gets 40 to show it's luck.
  const how = LOOK.has(id) ? 'look' : 'trick', play = (from, to) => { let w = 0; for (let k = from; k < to; k++) w += fight(id, k % 2 ? 'grinder' : 'brawler', how, { n: k }).won ? 1 : 0; return w; };
  let n = how === 'look' ? 2 : 6, won = play(0, n); if (won < n / 2 && how !== 'look') { won += play(n, 40); n = 40; }
  ok(`${id}: playing to the trick wins more than it loses`, won >= n / 2, `${won} of ${n}`);
}
