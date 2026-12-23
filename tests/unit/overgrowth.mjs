// The Druid's Overgrowth heals you for as long as you're standing in it, and Auto knows that's what it's for.
import * as g from '../../js/game.js';
import { character, BUILDS } from '../../tools/walls.mjs';
import { autoList } from '../../js/auto.js';
const { G } = g, ok = (n, c, x = '') => console.log(`${c ? 'ok' : 'FAIL'} ${n}${c ? '' : ' ' + x}`);
BUILDS.brush = { ...BUILDS.scholar, name: 'brush', classes: ['druid', 'mage', 'esotericist'], bar: ['overgrowth', 'missile', 'recollection', 'callwolf', 'breath'], points: { druid: 0, mage: 0, esotericist: 0 }, talents: {} };
const start = () => { const { s } = character('brush', 'spire', 75, 1); s.talents = {}; G.save = s; G.onEnd = () => {}; g.startRun('warren'); const r = G.run, st = G.stats; r.monsters = []; r.items = []; st.healing = 0; st.maxHp = 500; r.hp = 100; r.mana = 30; r.cds = {};
  for (let y = r.p.y - 4; y <= r.p.y + 4; y++) for (let x = r.p.x - 4; x <= r.p.x + 4; x++) if (r.map.t[y * r.map.w + x] !== undefined) r.map.t[y * r.map.w + x] = r.map.t[r.p.y * r.map.w + r.p.x];
  return { r, s, st, a: st.abilities.find(a => a.id === 'overgrowth') }; };
{ const { r, st, a } = start(), turns = a.growth.turns, each = a.growth.heal + Math.round(st.spellAll / turns); g.useAbility(a); let n = 0; const seen = []; for (let i = 0; i < 20 && r.growth; i++) { const was = r.hp; g.wait(); if (r.hp > was) { n++; seen.push(r.hp - was); } }
  ok('it heals every turn it lasts', r.hp - 100 >= each * turns && n >= turns - 1, `${r.hp - 100} healed in ${n} goes, ${each} a turn for ${turns}: ${seen}`); ok('and stops when the brush does', !r.growth); const was = r.hp; g.wait(); ok('for good', r.hp - was < each, String(r.hp - was)); ok("it's on the card by name", (r.did.healing.overgrowth || 0) >= each * turns, JSON.stringify(r.did.healing)); }
{ const { r, a } = start(); g.useAbility(a); g.wait(); r.p.x += 3; r.vis.fill(0); const was = r.hp; g.wait(); ok('not from outside it', r.hp - was < a.growth.heal + 1, String(r.hp - was)); }
{ const { r, s, st, a } = start(), all = st.abilities; s.autoAbilities = []; s.autoSeen = []; autoList(s, ['missile', 'overgrowth'].map(id => all.find(x => x.id === id)), all); ok('Auto puts it with the heals', s.autoAbilities.join() === 'overgrowth,missile', s.autoAbilities.join());
  const rat = { ...g.foeFor('rat', 5), hp: 999 }; r.monsters = [{ uid: 1, id: 'rat', def: rat, x: r.p.x + 2, y: r.p.y, hp: 999, awake: true, stun: 0, cd: 0 }]; r.vis.fill(1); const pick = () => g.autoAbilityPick(['overgrowth'], {})?.a.id;
  ok("and uses it when you're hurt, archers or not", pick() === 'overgrowth', String(pick())); r.hp = st.maxHp; ok("but not when you aren't", !pick(), String(pick())); r.hp = 100; r.growth = { tiles: [], turns: 5, heal: 3, x: r.p.x, y: r.p.y, radius: 2 }; ok("or when you're already in some", !pick()); }
