// The order Auto starts out with: heals, help, mana, attacks that recharge, attacks that don't, Throw Rock.
import { autoList } from '../../js/auto.js';
import { D } from '../../js/data.js';
import '../../tools/walls.mjs';
const ok = (n, c, x = '') => console.log(`${c ? 'ok' : 'FAIL'} ${n}${c ? '' : ' ' + x}`), all = Object.values(D.classes).flatMap(c => c.abilities), ab = id => all.find(a => a.id === id);
const s = {}; autoList(s, ['throw', 'recollection', 'mend'].map(ab), all); ok('to begin with', s.autoAbilities.join() === 'mend,recollection,throw', s.autoAbilities.join());
autoList(s, ['litany', 'breath', 'recollection'].map(ab), all); ok('Litany goes in ahead of Recollection, or it would never get a turn', s.autoAbilities.join() === 'mend,breath,litany,recollection,throw', s.autoAbilities.join());
s.autoAbilities = ['recollection', 'litany']; autoList(s, ['litany', 'recollection', 'aimed'].map(ab), all); ok('an order you made yourself stays put', s.autoAbilities.join() === 'recollection,litany,aimed', s.autoAbilities.join());
s.autoAbilities = ['recollection']; autoList(s, ['litany'].map(ab), all); ok('and one you switched off stays off', s.autoAbilities.join() === 'recollection');
