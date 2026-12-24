// What came out of having Biscuit play all 24 classes: big spells that hit like it, Auto saving up for them, credit for the classes that help,
// and the Showground treating you like you'd walked onto a new floor.
import * as g from '../../js/game.js';
import { autoKind, autoSort, autoSorted, autoChoice } from '../../js/auto.js';
import { tally, tallyLines, idleOnBar } from '../../js/tally.js';
import { startAct } from '../../js/arena.js';
import { tameable, listening } from '../../js/kits3.js';
import { D } from '../../js/data.js';
import { start as begin, ok, G } from '../lib/kit.mjs';
const still = { stun: 999 }, row = (r, id) => tally(r.did).find(x => x.id === id), share = (r, id, name) => row(r, id)?.list.find(x => x.name === name);

// A spell with spellTimes gets more out of your spell power.
{ const { r, foe, use } = begin('mage', ['missile', 'starfall'], {}, { stats: { spellAll: 100, spellPct: 0 } }), m = foe(2, 0, {}, still); use('missile', m); const one = 9999 - m.hp; m.hp = 9999; use('starfall'); const two = 9999 - m.hp;
  ok('Starfall counts your spell power double', Math.abs(two - 200) <= 8 && Math.abs(one - 100) <= 8, `${one} ${two}`); }
// Auto: the slow ones first, and it saves for them.
{ const ab = id => Object.values(D.classes).flatMap(c => c.abilities).find(a => a.id === id); ok('a slower attack goes ahead of a quicker one', autoKind(ab('ricochet')) < autoKind(ab('sparkarrow')) && autoKind(ab('bigone')) < autoKind(ab('cast'))); ok('and both ahead of one that is always ready', autoKind(ab('cast')) < autoKind(ab('missile'))); }
{ const { r, foe } = begin('mage', ['starfall', 'missile'], {}), pick = () => g.autoAbilityPick(['starfall', 'missile'], {})?.a.id; for (let i = 0; i < 3; i++) foe(2, i - 1, {}, still); G.stats.maxMana = 99;
  r.cds = {}; r.mana = 99; ok('with the mana, the big one', pick() === 'starfall', pick()); r.mana = 9; ok('nearly there, so Missile waits', pick() !== 'missile', pick()); r.mana = 4; r.held = 0; ok('and a long way off, for a few turns', pick() !== 'missile', pick());
  r.mana = 9; r.held = D.tuning.autoSave.turns; ok('it only waits so long', pick() === 'missile', pick()); }
// A trap is a trap, not your weapon.
{ const { r, foe, use, ab } = begin('ranger', ['snare', 'aimed'], {}), m = foe(3, 0, {}); m.root = 0; use('snare'); const [x, y] = [r.p.x, r.p.y]; r.p.y += 2; m.x = x; m.y = y - 1; for (let i = 0; i < 6 && r.traps.length; i++) g.wait(); ok('Snare Trap gets the credit', r.traps.length === 0 && share(r, 'damage', 'Snare Trap')?.n > 0, JSON.stringify(r.did.damage)); }
// Blessing, then Mend.
{ const { r, use, ab } = begin('priest', ['blessing', 'mend'], {}), mend = ab('mend'); r.hp = 100; const c = g.costOf(mend); use('blessing'); ok('after a Blessing, the next Mend is free', c > 0 && g.costOf(mend) === 0, `${c} ${g.costOf(mend)}`); use('mend'); ok('just the one', g.costOf(mend) === c, g.costOf(mend)); }
// Field Brew
for (const [name, tal, every] of [['every other floor', null, 2], ['every floor, with Steady Pour', 'steady', 1]]) {
  const { r, use, ab } = begin('apothecary', ['fieldbrew'], {}), a = ab('fieldbrew'); if (tal) a.fallow = 0; const done = []; for (let f = 1; f <= 4; f++) { r.floor = f; r.once = {}; if (use('fieldbrew')) done.push(f); ok('not twice on one floor', use('fieldbrew') === false); }
  ok(`Field Brew: ${name}`, done.join() === (every === 2 ? '1,3' : '1,2,3,4'), done.join()); }
// Credit for songs, war cries and company.
{ const { r, foe, use } = begin('bard', ['marching', 'lullaby'], {}), m = foe(1, 0, { damage: [100, 100] }); for (let i = 0; i < 4; i++) g.strike(m, 1); const s = share(r, 'extra', 'Marching Song'); ok('the Marching Song shows what it added', s && Math.abs(s.pct - 23) <= 2, JSON.stringify(r.did.extra));
  use('lullaby'); for (let i = 0; i < 4; i++) g.wait(); ok('and Lullaby what it took off', share(r, 'kept', 'Lullaby')?.pct >= 15, JSON.stringify(r.did.kept)); ok("on the end card too", /Harder hits from/.test(tallyLines(r.did, [])) && /Softer hits from/.test(tallyLines(r.did, []))); }
{ const { r, foe, use } = begin('warrior', ['warcry'], {}); foe(1, 0, { damage: [100, 100] }); use('warcry'); for (let i = 0; i < 2; i++) g.wait(); ok('and a War Cry', share(r, 'kept', 'War Cry')?.n > 0, JSON.stringify(r.did.kept)); }
{ const { r, foe } = begin('clockmaker', ['springshot'], {}, { stats: { clock: 3 } }); foe(1, 0, { damage: [1, 1] }); for (let i = 0; i < 9; i++) g.wait(); ok('the Clockmaker counts its turns', r.did.free >= 2 && /Turns nobody else got/.test(tallyLines(r.did, [])), r.did.free); }
{ const { r, foe } = begin('gambler', ['loadeddice'], {}, { stats: { house: 1 } }); const m = foe(1, 0, {}, still); for (let i = 0; i < 6; i++) { r.mana = 99; r.cds = {}; g.useAbility(G.stats.abilities.find(a => a.id === 'loadeddice'), m); } ok('the Gambler counts what it did not pay for', r.did.house >= 2 && /on the house/.test(tallyLines(r.did, [])), r.did.house); }
// Perfect Recall doesn't take a turn.
{ const { r, foe, use } = begin('esotericist', ['perfectrecall'], {}); foe(3, 0, {}, still); const t = r.turn; use('perfectrecall'); ok('Perfect Recall takes no turn, and runs for 8', r.turn === t && r.perfect.turns === 8, `${r.turn - t} ${r.perfect?.turns}`); let n = 0; while (r.perfect && n < 20) { g.wait(); n++; } ok('8 of them', n === 8, n); }
// Backstab takes a couple of turns to come back, unless something dies of it.
{ const { r, foe, use } = begin('rogue', ['backstab'], {}), a = foe(1, 0, {}, still); use('backstab', [1, 0]); ok('Backstab has to come back', r.cds.backstab > 0, r.cds.backstab); r.cds = {}; r.mana = 99; a.hp = 1; use('backstab', [1, 0]); ok('but not if it kills', !r.monsters.includes(a) && !(r.cds.backstab > 0), r.cds.backstab); }
// Execute costs nothing if it kills: no mana, and nobody else gets a turn.
{ const { r, foe, ab } = begin('rogue', ['execute'], {}), a = foe(1, 0, { hp: 1000 }, still), c = ab('execute').mana; r.mana = 50; r.cds = {}; a.def.hp = 1000; a.hp = 300; const t = r.turn || 0; g.useAbility(ab('execute'), [1, 0]); ok('an Execute that kills is free', !r.monsters.includes(a) && (r.turn || 0) === t && r.mana >= 50, `${r.turn - t} turns, ${r.mana} mana`);
  const b = foe(1, 0, { hp: 9999 }, still); b.hp = 3000; r.mana = 50; g.useAbility(ab('execute'), [1, 0]); ok("and one that doesn't isn't", r.monsters.includes(b) && r.turn === t + 1 && r.mana < 50 && r.mana >= 50 - c, `${r.turn - t} turns, ${r.mana} mana`); }
// Guardian Spirit waits until you're hurt, and the end card doesn't blame your mana for something you never needed.
{ const { r, foe } = begin('priest', ['guardian', 'mend'], {}), max = G.stats.maxHp, pick = () => g.autoAbilityPick(['guardian'], {})?.a.id; foe(2, 0, {}, still); r.hp = max; ok('Guardian Spirit waits at full Health', pick() !== 'guardian'); r.hp = Math.round(max / 2); ok('and not once you are hurt', pick() === 'guardian', pick());
  ok('never needed is its own reason', idleOnBar({ missed: { mend: { fine: 90 } } }, ['mend']).join() === 'Mend (you were never hurt enough to need it)' && idleOnBar({ missed: { mend: { fine: 90, mana: 3 } } }, ['mend']).join() === 'Mend (not enough mana)');
  G.save.bar = ['mend']; r.hp = max; r.mana = 0; r.did.missed = {}; autoChoice({}, ['mend'], {}, true); ok('at full Health with no mana, Auto puts it down as not needed', r.did.missed.mend?.fine === 1 && !r.did.missed.mend.mana, JSON.stringify(r.did.missed)); }
// An area attack that would only catch one waits for something harder that's ready up close, too.
{ const { r, foe } = begin('paladin', ['holystrike', 'arcaneblast'], { }, { stats: { spellAll: 1, spellPct: 0 } }); if (G.stats.abilities.some(a => a.id === 'arcaneblast')) { foe(1, 0, {}, still); r.mana = 99; const p = g.autoAbilityPick(['arcaneblast', 'holystrike'], {}); ok('Arcane Blast lets Holy Strike have the one next to you', p?.a.id === 'holystrike', p?.a.id); } }
// A Showground act is your last run too.
{ begin('warrior', ['cleave'], {}); startAct('chief'); g.wait(); g.endRun('left'); const l = G.save.lastRun; ok('an act counts as your last run', l.id === 'act' && l.act === 'chief' && l.kind === 'left' && !!l.did, JSON.stringify(l).slice(0, 160)); }
// Taming
{ const { r, foe } = begin('beastmaster', ['tame'], {}), m = foe(2, 0, { hp: 100 }), b = foe(3, 0, { boss: true, hp: 100 }); m.def.hp = b.def.hp = 100; m.def.hp = 9000; b.hp = 10; m.hp = 8000; ok('not listening yet', tameable(m) && !listening(m)); m.hp = 4000; ok('listening', listening(m)); m.def.hp = m.hp = Math.floor(g.avgWeapon(G.stats)); ok('and so is something one hit would finish', listening(m)); ok('not a boss', !tameable(b)); }
// By hand, your beast gives you two turns to tame something before it goes for it. Not on Auto, not without Tame, and not for one of its own kind.
{ const go = (auto, bar, kind) => { const { r, foe } = begin('beastmaster', bar, {}); G.save.beast = 'rat'; g.wait(); const al = (r.allies || []).find(a => a.from === 'beast'); if (al) { al.x = r.p.x + 1; al.y = r.p.y; } const m = foe(2, 0, { hp: 5, damage: [1, 1] }, still); m.id = kind; let n = 0;
    while (r.monsters.includes(m) && n < 12) { if (auto) r.autoTurn = r.turn || 0; g.wait(); n++; } return al ? n : 'no beast'; };
  const [hand, auto, off, own] = [go(false, ['tame'], 'goblin'), go(true, ['tame'], 'goblin'), go(false, ['sicem'], 'goblin'), go(false, ['tame'], 'rat')];
  ok('your beast waits two turns for you to tame something', hand === auto + 2, `${hand} turns by hand, ${auto} on Auto`); ok('but not without Tame on your bar', off === auto, `${off}`); ok('or for one of its own kind', own === auto, `${own}`); }
// The Showground: whatever a new floor gives you, the ring does too.
{ begin('beastmaster', ['sicem'], {}); startAct('chief'); const r = G.run; ok('your beast is there from the start', (r.allies || []).some(a => a.from === 'beast'), JSON.stringify(r.allies)); ok('and nobody there can be tamed', r.monsters.every(m => !tameable(m))); }
{ begin('mason', ['buttress'], {}, { tal: {} }); startAct('forgemaster'); const r = G.run, b = r.arena.boss, g0 = r.map.ring; [r.p.x, r.p.y] = [g0.x + 1, g0.y + g0.h - 1]; r.allies = []; r.warn = []; const spots = [[-1, 0], [1, 0], [-1, -1], [0, -1], [1, -1]].map(([dx, dy]) => [r.p.x + dx, r.p.y + dy]);
  for (const [x, y] of spots) g.newAlly({ id: 'wallblock', name: 'Buttress', from: 'buttress', x, y, hp: 30, max: 30, dmg: [0, 0], armor: 0, turns: 99, still: true, block: true, pull: 0 }); let n = 0; while (n < 25 && r.allies.length === 5) { r.hp = G.stats.maxHp; g.wait(); n++; }
  ok('walled in at the Showground, the Forgemaster comes over and knocks a hole in it', r.allies.length < 5, `${n} turns, ${r.allies.length} up`); while (n < 40 && g.cheb(b, r.p) > 1 && !r.over) { r.hp = G.stats.maxHp; g.wait(); n++; } ok('and comes through', g.cheb(b, r.p) <= 1, `${n} turns`); }
{ begin('mason', ['buttress'], {}, { tal: {} }); startAct('forgemaster'); const r = G.run, b = r.arena.boss; r.allies = []; r.warn = []; b.def = { ...b.def, damage: [1, 1] };
  const [x, y] = [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [-1, -1]].map(([dx, dy]) => [b.x + dx, b.y + dy]).find(([x, y]) => g.walkable(x, y) && !(x === r.p.x && y === r.p.y)); g.newAlly({ id: 'wallblock', name: 'Buttress', from: 'buttress', x, y, hp: 3000, max: 3000, dmg: [0, 0], armor: 50, turns: 99, still: true, block: true, pull: 0 });
  b.taunt = r.allies[0].uid; b.root = 99; let n = 0; while (n < 30 && r.allies.length) { b.taunt = r.allies[0].uid; b.root = 99; r.hp = G.stats.maxHp; g.wait(); n++; } ok('a boss gets through a block in a few swings, however far past it you are', !r.allies.length, `${r.allies[0]?.hp} left after ${n}`); }
{ begin('paymaster', ['smallchange'], {}); startAct('chief'); ok('and the purse is full', G.run.coins >= 40, G.run.coins); }
// "Would hit 2+", and Sort it for me.
{ const { r, foe, ab } = begin('pyromancer', ['fireball', 'firebolt'], {}), pick = c => g.autoAbilityPick(['fireball', 'firebolt'], c), two = { fireball: { hits: 2 } }; r.mana = 99; r.cds = {}; const a = foe(3, 0, {}, still);
  ok('one enemy: Fireball waits for company', pick(two)?.a.id === 'firebolt', pick(two)?.a.id); const b = foe(-4, 0, {}, still), c = foe(-5, 1, {}, still); const o = pick(two); ok('two together, and it goes there, not at the nearest', o?.a.id === 'fireball' && [b, c].includes(o.dir), [o?.a.id, o?.dir?.x - r.p.x]);
  r.monsters = [a]; a.def.boss = true; ok('a boss by itself is enough', pick(two)?.a.id === 'fireball', pick(two)?.a.id); ok('and with no conditions it goes when it likes', pick({})?.a.id === 'fireball');
  a.def.boss = false; r.mana = 5; ok("it doesn't save up for one that wouldn't go", pick(two)?.a.id === 'firebolt', pick(two)?.a.id); }
{ const { st } = begin('pyromancer', ['firebolt', 'fireball'], {}), s = { autoAbilities: ['firebolt', 'fireball', 'payback'], bar: [] }, mine = ['firebolt', 'fireball', 'payback'].map(id => st.abilities.find(a => a.id === id)); ok('no board, no conditions', (autoSort(s, mine), !s.autoConds)); ok('not sorted yet, with the board', !autoSorted(s, mine, true));
  autoSort(s, mine, true); ok('area attacks to the front, for two or more', s.autoAbilities[0] === 'fireball' && s.autoConds.fireball.hits === 2 && !s.autoConds.firebolt, JSON.stringify(s)); ok('and now it is', autoSorted(s, mine, true));
  { const { st } = begin('druid', ['guardian_treant', 'callcrow'], {}), d = { autoAbilities: ['guardian_treant', 'callcrow'] }; autoSort(d, ['guardian_treant', 'callcrow'].map(id => st.abilities.find(a => a.id === id)), true); ok('the treant waits for plenty of mana, and the crow goes whenever', d.autoConds.guardian_treant?.manaOver === 75 && !d.autoConds.callcrow, JSON.stringify(d)); }
  s.autoConds.fireball = { hp: 50 }; autoSort(s, mine, true); ok("conditions you've set stay as they are", JSON.stringify(s.autoConds.fireball) === '{"hp":50}'); }
{ const { r, foe, use } = begin('pyromancer', ['wildfire'], {}), m = foe(3, 0, {}, still), n = foe(4, 0, {}, still); m.burn = { dmg: 10, turns: 3 }; const at = m.hp; use('wildfire'); ok("Wildfire: twice what the Burn had left", at - m.hp === 60, at - m.hp); ok('and it jumps next door', !!n.burn && !m.burn); }
