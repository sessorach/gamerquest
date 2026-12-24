// The order Auto starts out with: heals, help, mana, attacks that recharge, attacks that don't, Throw Rock.
import { autoList } from '../../js/auto.js';
import { D } from '../../js/data.js';
import '../../tools/walls.mjs';
const ok = (n, c, x = '') => console.log(`${c ? 'ok' : 'FAIL'} ${n}${c ? '' : ' ' + x}`), all = Object.values(D.classes).flatMap(c => c.abilities), ab = id => all.find(a => a.id === id);
const s = {}; autoList(s, ['throw', 'recollection', 'mend'].map(ab), all); ok('to begin with', s.autoAbilities.join() === 'mend,recollection,throw', s.autoAbilities.join());
autoList(s, ['litany', 'breath', 'recollection'].map(ab), all); ok('Litany goes in ahead of Recollection, or it would never get a turn', s.autoAbilities.join() === 'mend,breath,litany,recollection,throw', s.autoAbilities.join());
s.autoAbilities = ['recollection', 'litany']; autoList(s, ['litany', 'recollection', 'missile'].map(ab), all); ok('an order you made yourself stays put', s.autoAbilities.join() === 'recollection,litany,missile', s.autoAbilities.join());
s.autoAbilities = ['recollection']; autoList(s, ['litany'].map(ab), all); ok('and one you switched off stays off', s.autoAbilities.join() === 'recollection');
// Sort it for me: only what your classes have, and the rest of the list keeps its place. Switching one on puts it where it'd go.
{ const { autoSort, autoSorted, autoPut } = await import('../../js/auto.js'), mage = all.filter(a => ['missile', 'arcaneblast', 'bandage', 'breath'].includes(a.id)), t = { autoAbilities: ['missile', 'holystrike', 'arcaneblast', 'bandage'] };
  ok('out of order', !autoSorted(t, mage)); autoSort(t, mage); ok('sorted, with the Paladin left where it was', t.autoAbilities.join() === 'bandage,holystrike,arcaneblast,missile', t.autoAbilities.join()); ok('and it knows it is', autoSorted(t, mage));
  autoPut(t, 'breath', mage); ok('one you switch on goes in ahead of the attacks, a benched class\'s too', t.autoAbilities.join() === 'bandage,breath,holystrike,arcaneblast,missile', t.autoAbilities.join());
  { const u = { autoAbilities: ['bandage', 'missile'] }, map = all.filter(a => ['bandage', 'herebe'].includes(a.id)); autoPut(u, 'herebe', map); ok("added while the Mage is out, it's still ahead of Magic Missile", u.autoAbilities.join() === 'bandage,herebe,missile', u.autoAbilities.join()); }
  const e = {}; ok('nothing on the list is fine', autoSorted(e, mage)); autoSort(e, mage); ok('and stays nothing', e.autoAbilities.length === 0); }
// A talent can put a Root on an attack (Pin Down, Bone Prison). It's still the attack that's always ready, so it still goes last.
{ const pinned = { ...ab('aimed'), root: 1 }, volley = ab('volley'), s = {}; autoList(s, [pinned, volley, ab('entangle'), ab('bandage')], all.map(a => a.id === 'aimed' ? pinned : a)); ok('Pin Down leaves Aimed Shot behind Volley', s.autoAbilities.join() === 'bandage,entangle,volley,aimed', s.autoAbilities.join()); }
// Of the attacks that are always ready: what only works on the nearly dead, then the ones up close, then the ones from afar.
{ const t = {}; autoList(t, ['firebolt', 'backstab', 'execute', 'fireball'].map(ab), all); ok('Backstab, which has to come back, then Execute, then Firebolt', t.autoAbilities.join() === 'fireball,backstab,execute,firebolt', t.autoAbilities.join()); }
{ const t = {}; autoList(t, ['blink', 'tame', 'sicem', 'missile'].map(ab), all); ok("Blink and Tame are yours to use", t.autoAbilities.join() === 'sicem,missile', t.autoAbilities.join()); }
