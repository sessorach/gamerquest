// The Angler (js/kits2.js): mana for company, and dragging enemies to you, or you to them.
import * as g from '../../js/game.js';
import * as K2 from '../../js/kits2.js';
import { start, ok, G } from '../lib/kit.mjs';
const BAR = ['cast', 'castnet', 'chum', 'gaff', 'bigone'], still = { stun: 99 };
const mana = (r, f) => { r.mana = 20; r.owed = 0; f(); return r.mana - 20; };

{ const { r, st, foe } = start('angler', BAR); ok('6 mana for company', st.hookMana === 6, st.hookMana);
  const m = foe(3, 0); ok('nothing while it is still coming', mana(r, () => g.wait()) === 0); ok('6 when it gets here', mana(r, () => g.wait()) === 6, `${r.mana - 20} at ${m.x - r.p.x}`); ok('and only once', mana(r, () => g.wait()) === 0);
  m.x += 1; ok('stepping back and forth does not pay again', mana(r, () => { g.wait(); g.wait(); }) === 0); }
{ const { r, foe, use, d } = start('angler', BAR), m = foe(6, 0, {}, still); r.monsters[0].stun = 0; r.mana = 50; use('cast', m);
  ok('Cast hits for 120%', m.hp === 9879, m.hp); ok('and drags it next to you', d(m) === 1, d(m)); ok('and pays for itself', r.mana === 54, r.mana); ok('it shows it sliding over', r.fx.some(f => f.slide && f.who === m));
  m.x += 5; use('cast', m); ok('dragging it again pays again', r.mana === 58, r.mana); ok('and both count for the trial', r.dragged === 2, r.dragged); }
{ const { r, foe, use, d } = start('angler', BAR), a = foe(2, 0, {}, still), b = foe(6, 0, {}, still); a.y += 0; use('cast', b); ok('round somebody in the way', d(b) === 1 && d(a) === 2, `${d(b)} ${d(a)}`); }
{ const { r, foe, use, d } = start('angler', BAR), m = foe(6, 0, { boss: true, damage: [0, 0] }, still), x = r.p.x; use('cast', m); ok('a boss stays put, and you go', m.x === x + 6 && d(m) === 1, `${m.x - x} ${d(m)}`); ok('which counts for the capstone', r.bossHooked === true);
  ok('and it gives 2 a turn from there', mana(r, () => g.wait()) === 2, r.mana - 20); }
{ const { r, foe, use } = start('angler', BAR), a = foe(4, 0, {}, still), b = foe(5, 1, {}, still), c = foe(1, 3, {}, still); a.stun = b.stun = 0; use('castnet', a); ok('Net Roots what it lands on, and nothing else', a.root > 0 && b.root > 0 && !c.root, [a.root, b.root, c.root]); ok('without moving it', a.x === r.p.x + 4); }
{ const { r, foe, use, d } = start('angler', BAR, { dragnet: 2 }), a = foe(5, 0, {}, still); use('castnet', a); ok('Dragnet hauls it in 2 first', d(a) === 3 && a.root > 0, `${d(a)}`); }
{ const { r, foe, use, d } = start('angler', BAR), l = [foe(4, 0, {}, still), foe(5, 0, {}, still), foe(-3, 2, {}, still), foe(0, 6, { boss: true }, still)]; r.mana = 50; use('chum'); ok('Chum brings everyone 3 closer', d(l[0]) === 1 && d(l[1]) === 2 && d(l[2]) === 1, l.map(d)); ok('not bosses', d(l[3]) === 6); ok('and pays for the ones who got here', r.mana === 50 - 4 + 12, r.mana);
  r.monsters = r.monsters.filter(m => d(m) <= 1); const t = r.turn; ok('with nobody left to bring, it is refused', use('chum') === false && r.turn === t); }
{ const { foe, use } = start('angler', BAR), m = foe(1, 0, {}, still); use('gaff', [1, 0]); ok('Gaff hits for 200%', m.hp === 9799, m.hp); m.landed = true; use('gaff', [1, 0]); ok('300% once it has been hooked', m.hp === 9499, m.hp); }
{ const { foe, use } = start('angler', BAR), m = foe(2, 1, {}, still), n = foe(3, 0, {}, still); use('bigone'); ok('The Big One bites within 2 tiles for 300%', m.hp === 9699 && n.hp === 9999, [m.hp, n.hp]); }
{ const { r, foe, use } = start('angler', BAR, {}, { stats: { spellAll: 300 } }), m = foe(4, 0, {}, still); use('cast', m); ok('spell power, if that is bigger', m.hp === 9639, m.hp); }
// Talents.
{ const { r, foe, use, ab } = start('angler', BAR, { biteFree: 1, landedHeal: 0.03, twoLines: 1, dragDaze: 1, barrel: 0.25 }), a = foe(5, 0, { hp: 50 }, still), b = foe(0, 5, {}, still); r.hp = 500; b.stun = 0; use('cast', a); ok('Two on the Line hooks a second one', b.landed && Math.abs(b.y - r.p.y) === 1, b.y - r.p.y); ok('Off Balance dazes it', b.stun === 0 && r.hp >= 500, `${b.stun} ${r.hp}`);
  ok('They\'re Biting makes the next one free', g.costOf(ab('cast')) === 0 && g.costOf(ab('gaff')) === 5); b.hp = 1; g.strike(b, 1); ok('Fish Supper heals for what you had a line in', r.hp === 530, r.hp);
  const m = foe(1, 0, {}, still); foe(1, 1, {}, still); foe(-1, 0, {}, still); use('gaff', [1, 0]); ok('Fish in a Barrel: 25% harder with three beside you', m.hp === 9999 - 250, m.hp); }
{ const { r, foe, use, d } = start('angler', BAR, { throwBack: 4 }), m = foe(1, 0, {}, still); m.hooked = true; use('cast', m); ok('Too Small throws it back', d(m) === 5, d(m)); m.stun = 0; ok('and it pays when it comes back', mana(r, () => { for (let i = 0; i < 5; i++) g.wait(); }) >= 4); }
// Auto.
{ const { r, foe, use } = start('angler', BAR), near = foe(3, 0), far = foe(-5, 0, { range: 6 }); const p = () => g.autoAbilityPick(['cast']); ok('Auto casts at whoever is shooting', p()?.dir === far, p()?.dir?.x); far.def.range = 0; ok('then at the nearest', p()?.dir === near); r.monsters = [foe(1, 0)]; ok('and not at somebody who is already here', !p());
  r.monsters = [foe(4, 0), foe(4, 1), foe(-4, 1)]; ok('Net on two or more', g.autoAbilityPick(['castnet'])?.dir.x === r.p.x + 4); ok('Chum for a pack', g.autoAbilityPick(['chum'])?.a.id === 'chum'); r.monsters.length = 1; ok('neither for just one', !g.autoAbilityPick(['castnet', 'chum'])); r.monsters = [foe(1, 0), foe(2, 0)]; ok('The Big One waits for three', !g.autoAbilityPick(['bigone'])); foe(0, 2); ok('or it goes', !!g.autoAbilityPick(['bigone'])); }
