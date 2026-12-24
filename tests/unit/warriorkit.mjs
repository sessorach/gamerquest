// The Warrior as a front-line fighter (Payback, Cleave, Outnumbered, Warlord), and the Paladin's Guard that piles up.
import * as g from '../../js/game.js';
import { character, BUILDS } from '../../tools/walls.mjs';
const { G } = g, ok = (n, c, x = '') => console.log(`${c ? 'ok' : 'FAIL'} ${n}${c ? '' : ' ' + x}`);
function start(tal = {}, talents = {}) {
  BUILDS.kit = { ...BUILDS.shield, name: 'kit', classes: ['warrior', 'paladin', 'mage'], bar: ['payback', 'cleave', 'warcry', 'holystrike', 'breath'], points: { warrior: 0, paladin: 0, mage: 0 }, talents: {} };
  const { s } = character('kit', 'spire', 75, 1); s.talents = talents; G.save = s; G.onEnd = () => {}; g.startRun('warren');
  const r = G.run, st = G.stats; Object.assign(st.tal, tal); Object.assign(st, { maxHp: 1000, maxMana: 99, dodge: 0, crit: 0, armor: 0, healing: 0, offDmg: null, dmg: [100, 100] }); r.hp = 1000; r.ward = 0; r.monsters = []; r.items = [];
  const floor = r.map.t[r.p.y * r.map.w + r.p.x]; r.p.x = r.map.w >> 1; r.p.y = r.map.h >> 1; for (let y = r.p.y - 5; y <= r.p.y + 5; y++) for (let x = r.p.x - 5; x <= r.p.x + 5; x++) r.map.t[y * r.map.w + x] = floor;
  r.stairs = { x: 1, y: 1 }; g.updateFov(); const ab = id => st.abilities.find(a => a.id === id), use = (id, t) => { r.mana = 50; r.cds = {}; return g.useAbility(ab(id), t); };
  const foe = (dx, dy, dmg = 50) => { const def = { ...g.foeFor('goblin', 20), damage: [dmg, dmg], armor: 0, dodge: 0, hp: 9999 }, m = { id: 'goblin', def, x: r.p.x + dx, y: r.p.y + dy, hp: 9999, awake: true, stun: 0, cd: 0 }; r.monsters.push(m); return m; };
  return { r, s, st, ab, use, foe };
}
const lost = (m, f) => { const was = m.hp; f(); return was - m.hp; };
{ const { r, use, foe, ab } = start(), m = foe(1, 0); ok('Payback starts at 120% weapon damage', lost(m, () => use('payback', [1, 0])) === 120); ok('and the hit that came back winds it up', r.grudge === 1, String(r.grudge));
  g.wait(); g.wait(); ok('one more for every hit', r.grudge === 3, String(r.grudge)); ok('25% each', lost(m, () => use('payback', [1, 0])) === 195); for (let i = 0; i < 9; i++) g.wait(); ok('five at most', r.grudge === 5 && Math.abs(g.hitPower(ab('payback')) - 2.45) < 1e-9);
  r.ward = 999; r.grudge = 0; g.wait(); ok('a hit your Guard stops counts too', r.grudge === 1); ok('it makes no Guard itself', (r.ward = 0, use('payback', [1, 0]), r.ward === 0)); }
{ const { r, use, foe } = start(), l = [foe(1, 0, 0), foe(-1, 0, 0), foe(0, 1, 0)]; use('cleave'); ok('Cleave hits them all', l.every(m => m.hp === 9999 - 120)); r.monsters = l; G.stats.manaOnHurt = 0; use('cleave'); ok('for 5 mana, less 1 for each', r.mana === 48, String(r.mana)); }
{ const { r, st, ab, use, foe } = start({ cryMana: 2 }); foe(2, 0); foe(-2, 0); st.manaOnHurt = 0; use('warcry'); ok('Warlord: 2 mana for each enemy it reaches', r.mana === 50 - ab('warcry').mana + 4, String(r.mana)); ok('and Payback at full', r.grudge === 5); }
{ const { r } = start({}, {}), hit = tal => { const { r, foe, st } = start(); st.crowdCut = tal; foe(1, 0, 100); foe(-1, 0, 0); foe(0, 1, 0); g.wait(); return 1000 - r.hp; }; ok('Outnumbered: 8% less for each one after the first', hit(0) - hit(0.08) === 16, `${hit(0)} ${hit(0.08)}`); void r; }
{ const { r, ab, use, foe } = start(), m = foe(1, 0, 0), side = foe(1, 1, 0); r.grudge = 0; ab('payback').sweep = 0.45; use('payback', [1, 0]); ok('Wide Arc catches the rest', side.hp === 9999 - 54 && m.hp === 9999 - 120, `${side.hp} ${m.hp}`); }
{ const { r, st, ab, use, foe } = start(); foe(1, 0, 0).stun = 99; st.overflow = 0.25; use('holystrike', [1, 0]); ok('Holy Strike: half the damage as Guard', r.ward === 60, String(r.ward)); use('holystrike', [1, 0]); ok('and the next one adds to it', r.ward === 120, String(r.ward));
  for (let i = 0; i < 9; i++) use('holystrike', [1, 0]); ok('as far as Overflow goes', r.ward === 250, String(r.ward)); r.hp = 500; use('holystrike', [1, 0]); ok('it heals nothing', r.hp === 500); ab('holystrike').drain = 0.25; use('holystrike', [1, 0]); ok('until Zealot', r.hp === 530, String(r.hp)); }
// A save from when the Warrior had Iron Strike.
{ const store = {}; globalThis.localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; }, removeItem: k => { delete store[k]; } }; const sv = await import('../../js/save.js'), s = sv.newSave();
  Object.assign(s, { active: ['warrior'], unlocked: ['warrior'], bar: ['iron', 'throw', null, null, null], autoAbilities: ['iron'], autoSeen: ['iron'], builds: [{ name: 'x', active: ['warrior'], talents: {}, bar: ['iron'] }] }); sv.setSlot?.(1); sv.writeSave(s);
  const l = sv.loadSave(1) || sv.loadSave(); ok('old saves get Payback where Iron Strike was', l && l.bar[0] === 'payback' && l.autoAbilities[0] === 'payback' && l.builds[0].bar[0] === 'payback', JSON.stringify(l?.bar)); }
