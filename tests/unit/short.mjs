// The Showground's short versions: every floor's fair to start on, each ringleader's edge works and goes when they do, and what it pays.
import { character } from '../../tools/walls.mjs';
import { shortRun } from '../../tools/short.mjs';
import * as g from '../../js/game.js';
import * as ar from '../../js/arena.js';
import * as sh from '../../js/short.js';
import { D } from '../../js/data.js';
const { G } = g, ok = (n, c, x = '') => console.log(`${c ? 'ok' : 'FAIL'} ${n}${c ? '' : ' ' + x}`), at = (x, y) => y * G.run.map.w + x;
const begin = (id, o, n = 0) => { const { s } = character('brawler', ar.actDef(id).dungeon, ar.actLevel(id), n); s.potions = { health: 5 }; G.save = s; G.stats = g.computeStats(s); G.onEnd = () => {}; ar.startAct(id, o); return G.run; };
// A floor with only this ringleader's edge on, everyone else cleared off, and you in the middle of it.
const only = (k, id = Object.keys(D.arena.shorts).find(i => D.arena.shorts[i].edges.includes(k))) => { const r = begin(id); r.arena.leaders.forEach(l => { if (l.edge !== k) l.down = true; }); const l = r.arena.leaders.find(l => l.edge === k); r.monsters = [l.m]; G.stats.dodge = 0; G.stats.armor = 0; r.ward = 0; r.hp = G.stats.maxHp = 1000; return { r, l }; };
// Two free tiles side by side with a clear floor round them.
const spot = r => { for (let y = 2; y < r.map.h - 2; y++) for (let x = 2; x < r.map.w - 2; x++) if ([[0, 0], [1, 0], [0, 1], [1, 1]].every(([a, b]) => g.walkable(x + a, y + b))) return { x, y }; };

for (const id of sh.shortIds()) { const a = ar.actDef(id); let bad = '';
  ok(`${id} has its words, a real dungeon and three edges`, a.name && a.patter && D.dungeons[a.dungeon] && a.edges.length === 3 && new Set(a.edges).size === 3 && a.edges.every(k => D.arena.edges[k]) && a.par > 0 && a.pay.supply > 0);
  for (let n = 0; n < 12; n++) { const r = begin(id, {}, n), d = g.distMap();
    if (r.arena.leaders.length !== 3) bad = 'not three ringleaders'; if (r.arena.leaders.some(l => d[at(l.m.x, l.m.y)] < 0)) bad = 'one you cannot reach';
    if (r.monsters.some(m => m.awake)) bad = 'something awake already'; if (r.stairs || r.items.length || r.chest || r.altar) bad = 'something left lying about'; if (r.monsters.length < 9) bad = 'nearly empty'; }
  ok(`${id} is fair to start on`, !bad, bad); }
{ const r = begin('s_mine'), hp = r.hp; ok('full Health, no potions', hp === G.stats.maxHp && !g.usePotion('health')); ok('you can see the layout', r.seen.every(Boolean)); }

// ---- nothing notices you until you're close ----
{ const { r, l } = only('hexer'), m = l.m; let t = null, far = null;
  for (let y = 1; y < r.map.h - 1 && !far; y++) for (let x = 1; x < r.map.w - 1 && !far; x++) for (const [dx, dy] of g.DIRS) if (!far && Array.from({ length: 6 }, (_, i) => [x + dx * i, y + dy * i]).every(([a, b]) => g.walkable(a, b))) { t = { x, y }; far = { x: x + dx * 5, y: y + dy * 5, dx, dy }; }
  Object.assign(r.p, { x: t.x, y: t.y }); if (far) { Object.assign(m, { x: far.x, y: far.y, awake: false }); g.updateFov(); ok('asleep from five squares off', r.vis[at(m.x, m.y)] && !m.awake); Object.assign(m, { x: t.x + 3 * far.dx, y: t.y + 3 * far.dy }); g.updateFov(); ok('awake from three', m.awake); }
  else ok('found a straight bit to test on', false); m.awake = false; g.hurt(m, 1); ok('hitting it wakes it', m.awake); }

// ---- the edges ----
const hit = (r, m) => { r.hp = 1000; m.def = { ...m.def, damage: [100, 100], lifesteal: 0, manaBurn: 0 }; g.monsterAttack(m); return 1000 - r.hp; };
{ const { r, l } = only('drummer'), a = hit(r, l.m); l.down = true; const b = hit(r, l.m); ok('the Drummer: a quarter harder, until he is down', a === 125 && b === 100, `${a} ${b}`); }
{ const { l } = only('armorer'), m = l.m; m.hp = m.def.hp = 5000; m.def.armor = 0; g.hurt(m, 100); const a = 5000 - m.hp; l.down = true; m.hp = 5000; g.hurt(m, 100); ok('the Armorer: a quarter less', a === 75 && 5000 - m.hp === 100, `${a} ${5000 - m.hp}`); }
{ const { r, l } = only('hexer'); r.curse = null; r.hp = 100; g.heal(100); const a = r.hp - 100; l.down = true; r.hp = 100; g.heal(100); ok('the Hexer: half the healing', a === 50 && r.hp === 200, `${a} ${r.hp - 100}`); }
{ const { r, l } = only('cook'), m = l.m; m.awake = true; m.def = { ...m.def, hp: 1000 }; m.hp = 500; sh.shortTick(); ok('the Cook: they heal', m.hp === 550, m.hp); l.down = true; sh.shortTick(); ok('and stop', m.hp === 550, m.hp); }
{ const { r, l } = only('crier'), n = r.monsters.length; r.arena.turns = D.arena.edges.crier.k - 1; sh.shortTick(); ok('the Crier: another pack, wide awake', r.monsters.length > n && r.monsters.slice(n).every(m => m.awake), `${n} ${r.monsters.length}`); l.down = true; const k = r.monsters.length; r.arena.turns = D.arena.edges.crier.k * 2 - 1; sh.shortTick(); ok('and no more after him', r.monsters.length === k); }
{ const r = begin('s_briarwood'), k = D.arena.edges.lookout.k, L = r.arena.leaders.find(l => l.edge === 'lookout'), keep = L.m, id = r.monsters.find(m => !m.lead).id; r.monsters = [keep]; const t = spot(r), a = g.spawnMonster(id, t.x, t.y, 901), b = g.spawnMonster(id, t.x + 1, t.y + 1, 902); r.p.x = r.map.start.x; a.awake = b.awake = false; g.hurt(a, 1); ok('the Lookout: the next pack comes too', a.awake && b.awake && k >= 1);
  a.awake = b.awake = false; L.down = true; g.hurt(a, 1); ok('and not once he is down', a.awake && !b.awake); }
{ const r = begin('s_briarwood'), lone = () => { const t = spot(r); r.monsters = r.monsters.filter(m => m.lead); return Object.assign(g.spawnMonster('wolf', t.x, t.y, 903), { hp: 1 }); }, L = r.arena.leaders.find(l => l.edge === 'miser'); let m = lone(); g.hurt(m, 99); ok('the Miser: no cheer for a pack', !r.arena.cheers && !r.monsters.includes(m)); L.down = true; m = lone(); g.hurt(m, 99); ok('a cheer for the last of a pack without him', r.arena.cheers === 1); }

{ const r = begin('s_mine'), m = r.monsters.find(m => !m.lead), q = D.arena.short.quick; D.arena.short.quick = [1, 1]; const was = r.monsters.find(o => o.id === m.id && !o.lead).def; const r2 = begin('s_mine'), m2 = r2.monsters.find(o => o.id === m.id && !o.lead); D.arena.short.quick = q;
  if (m2) ok('they go down faster and hit harder', Math.abs(was.hp / m2.def.hp - q[0]) < 0.06 && was.damage[1] >= m2.def.damage[1], `${was.hp} ${m2.def.hp}`); }
{ const { r, l } = only('crier'); r.arena.took = []; r.arena.turns = 9; r.ward = 0; hit(r, l.m); ok('it remembers who hit you', r.arena.took.length === 1 && r.arena.took[0][0] === 9 && r.arena.took[0][1].includes('Crier') && r.arena.took[0][2] === 100, JSON.stringify(r.arena.took)); }

// ---- winning, losing and pay ----
const finish = (r, turns) => { r.arena.turns = turns; for (const l of r.arena.leaders) { l.m.hp = 1; g.hurt(l.m, 9999); } };
{ const r = begin('s_mine'), s = G.save, a = ar.actDef('s_mine'), gold = s.gold; let end = null; G.onEnd = k => { end = k; };
  r.arena.leaders[0].m.hp = 1; g.hurt(r.arena.leaders[0].m, 9999); ok('one down is not a win', !r.arena.won && r.arena.leaders[0].down && r.arena.cheers === 1); r.p.x = r.map.start.x; r.p.y = r.map.start.y; finish(r, 20); ok('all three is', r.arena.won); r.hp = 9e5; g.wait(); ok('and it ends', r.over && end === 'victory');
  ok('double the first time, and a quarter more for being quick', s.gold - gold === Math.round(a.pay.gold * 2.5) && ar.winsOf(s, 's_mine') === 1 && ar.purseOf(s, 's_mine') === 0, `${s.gold - gold}`);
  const xp = s.totalXp, slain = JSON.stringify(s.slain || {}), g2 = s.gold; s.arena.purse.s_mine = 30; ar.startAct('s_mine'); const r2 = G.run; finish(r2, a.par + 5); r2.hp = 9e5; g.wait(); ok('slower pays the plain amount', s.gold - g2 === a.pay.gold, `${s.gold - g2}`); ok('no XP and no Beasts for the museum', s.totalXp === xp && JSON.stringify(s.slain || {}) === slain); }
{ const r = begin('s_grove'), s = G.save, was = JSON.stringify([s.gold, s.totalXp, s.xp, s.supplies, s.potions, s.clears]); g.endRun('death'); ok('losing costs nothing', r.over && JSON.stringify([s.gold, s.totalXp, s.xp, s.supplies, s.potions, s.clears]) === was); }
{ const r = begin('s_warren', { tall: true }); ok('the tall story is above your level', r.arena.lvl === ar.tallLevel(G.save) && r.monsters.every(m => m.def.lvl === r.arena.lvl), `${r.arena.lvl}`); }
// Somebody wins each one, playing by Auto's rules. (Which builds do is in tools/short.mjs.)
for (const id of sh.shortIds()) { let w = 0; for (let n = 0; n < 5 && !w; n++) for (const b of ['blaster', 'nightblade', 'sniper', 'shield']) if (!w) { const { s } = character(b, ar.actDef(id).dungeon, ar.actLevel(id), n); w += shortRun(s, id).won; } ok(`${id} can be won`, w > 0); }
