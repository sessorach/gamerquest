// The Ranger: Steady Aim both ways, a Volley that waits for a crowd, quick hounds, and bows.
import * as g from '../../js/game.js';
import { character, BUILDS } from '../../tools/walls.mjs';
import { fixOldGear } from '../../js/gear.js';
import { damageAt } from '../../js/scale.js';
import { D } from '../../js/data.js';
const { G } = g, ok = (n, c, x = '') => console.log(`${c ? 'ok' : 'FAIL'} ${n}${c ? '' : ' ' + x}`);
BUILDS.hunt = { ...BUILDS.scholar, name: 'hunt', classes: ['ranger', 'mage', 'esotericist'], bar: ['aimed', 'volley', 'missile', 'arcaneblast', 'hounds'], points: { ranger: 0, mage: 0, esotericist: 0 }, talents: {} };
// A clear floor at level 75, nothing on it.
const start = () => { const { s } = character('hunt', 'spire', 75, 1); s.talents = {}; s.qabilities = ['hounds']; G.save = s; G.onEnd = () => {}; g.startRun('warren');
  const r = G.run, st = G.stats; r.monsters = []; r.items = []; r.stairs = { x: 1, y: 1 }; st.maxHp = 99999; st.dodge = 0; st.crit = 0; r.hp = 99999; r.mana = 99; r.cds = {}; r.did ||= {};
  for (let y = r.p.y - 5; y <= r.p.y + 5; y++) for (let x = r.p.x - 5; x <= r.p.x + 5; x++) if (x >= 0 && y >= 0 && x < r.map.w && y < r.map.h) r.map.t[y * r.map.w + x] = r.map.t[r.p.y * r.map.w + r.p.x];
  g.updateFov(); const ab = id => st.abilities.find(a => a.id === id), use = (id, t) => { r.mana = 99; r.cds = {}; return g.useAbility(ab(id), t); };
  const foe = (dx, dy, o = {}) => { const def = { ...g.foeFor('goblin', 20), damage: [1000, 1000], armor: 0, ...o }, m = { id: 'goblin', def, x: r.p.x + dx, y: r.p.y + dy, hp: 9999, awake: true, stun: 0, cd: 0, root: 99 }; def.hp = 9999; r.monsters.push(m); return m; };
  return { r, s, st, ab, use, foe }; };
// Steady Aim
{ const { r, st, foe } = start(), took = (d, cut = 0.3) => { r.monsters = []; st.farCut = cut; const m = foe(d, 0, { range: 5 }), was = r.hp; g.monsterAttack(m, d > 1); return was - r.hp; };
  const full = took(3, 0); ok('there is a hit to soften', full > 100, String(full)); ok('three tiles off, it does 30% less to you', Math.abs(took(3) / full - 0.7) < 0.01, `${took(3)} of ${full}`); ok('and five', Math.abs(took(5) / full - 0.7) < 0.01);
  ok('two tiles off, all of it', took(2) === full); ok('and next to you, all of it', took(1) === full); }
{ const { st } = start(); ok('the class gives you both halves', st.farPct === 0.15 && st.farCut === 0.3, `${st.farPct} ${st.farCut}`); }
// Auto and area attacks
{ const { r, st, ab, foe } = start(), pick = ids => g.autoAbilityPick(ids, {})?.a.id; r.mana = 99; const a = foe(4, 0); ok('one enemy: Volley waits, and Aimed Shot takes it', pick(['volley', 'aimed']) === 'aimed', pick(['volley', 'aimed']));
  ok("with nothing better, Volley's fine", pick(['volley']) === 'volley'); r.cds.aimed = 2; ok('or while Aimed Shot is recharging', pick(['volley', 'aimed']) === 'volley'); r.cds = {};
  ok('an area attack that hits one enemy harder goes ahead anyway', pick(['arcaneblast', 'missile']) === 'arcaneblast', pick(['arcaneblast', 'missile']));
  foe(4, 1); ok('two together: Volley', pick(['volley', 'aimed']) === 'volley'); ok("which beats Aimed Shot once it's hitting two", 2 * ab('volley').power > ab('aimed').power); }
// The hounds
{ const { r, use, foe } = start(), m = foe(5, 0); use('hounds'); const l = r.allies; ok('three of them', l.length === 3 && l.every(a => a.quick), JSON.stringify(l)); l.splice(1); const h = l[0]; h.x = r.p.x; h.y = r.p.y + 1; g.wait(); ok('a hound runs two tiles a turn', g.cheb(h, m) === 3, String(g.cheb(h, m))); }
// Bows
{ const old = { base: 'bow', slot: 'weapon', ilvl: 40, damage: [10, 20], stats: {} }, uni = { base: 'bow', unique: 'stagbow', slot: 'weapon', ilvl: 40, damage: [10, 20], stats: {} }, now = damageAt(D.gear.bases.bow.damage, 40).join(), axe = { base: 'axe', slot: 'weapon', ilvl: 40, damage: [10, 20], stats: {} };
  fixOldGear(old); fixOldGear(uni); fixOldGear(axe); ok("a bow you've already got hits harder too", old.damage.join() === now && uni.damage.join() === now, `${old.damage} ${uni.damage} ${now}`); ok('and nothing else changes', axe.damage.join() === '10,20'); }
