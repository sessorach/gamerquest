// Every talent does something: one that changes an ability really changes it, and every other effect is one the game reads somewhere.
import { character } from '../../tools/walls.mjs';
import * as g from '../../js/game.js';
import { D } from '../../js/data.js';
import { readFileSync, readdirSync } from 'node:fs';
const ok = (n, c, x = '') => console.log(`${c ? 'ok' : 'FAIL'} ${n}${c ? '' : ' ' + x}`), code = readdirSync(new URL('../../js/', import.meta.url)).filter(f => f.endsWith('.js')).map(f => readFileSync(new URL(`../../js/${f}`, import.meta.url), 'utf8')).join('\n');
const { s } = character('brawler', 'gate', 100, 1); let n = 0; const dead = [], unread = [], same = [];
for (const [cls, tree] of Object.entries(D.talents.trees)) {
  s.unlocked = Object.keys(D.classes).filter(c => c !== 'adventurer'); s.active = [cls === 'adventurer' ? 'warrior' : cls]; s.qabilities = Object.values(D.classes).flatMap(c => c.abilities.filter(a => a.quest).map(a => a.id)); for (const c of s.unlocked) s.xp[c] = 1e12; s.testTalents = 1;
  const names = new Map();
  for (const t of tree.tiers.flat()) {
    n++; if (names.has(t.name)) same.push(`${cls}: ${t.name}`); names.set(t.name, 1);
    const shape = points => { s.talents = points; const st = g.computeStats(s); return st.abilities.map(a => [a.id, JSON.stringify({ ...a, desc: 0 })]); };
    // Milestones are always on here (testTalents opens every tier), so 'was' is the game with this one blanked out.
    const per = t.per, now = new Map(shape({ [cls]: { [t.id]: 1 } })); t.per = {}; const was = new Map(shape({ [cls]: { [t.id]: 1 } })); t.per = per;
    for (const k of Object.keys(t.per || {})) {
      if (k.includes('.')) { const id = k.split('.')[0]; if (id !== '*' && (!was.has(id) || was.get(id) === now.get(id))) dead.push(`${cls}.${t.id} (${k})`); }
      else if (!new RegExp(`\\b${k}\\b`).test(code)) unread.push(`${cls}.${t.id} (${k})`);
    }
  }
}
ok(`all ${n} talents with an ability in them change it`, !dead.length, dead.join(', ')); ok('and the rest are read by the game', !unread.length, unread.join(', ')); ok('no two talents in a tree share a name', !same.length, same.join(', '));
const lay = D.classes.paladin.abilities.find(a => a.id === 'layonhands'); ok("Lay on Hands says its share before you've got a Paladin", g.abilityDesc(lay) === 'Heal 40% of your max Health, plus your spell power.', g.abilityDesc(lay));
