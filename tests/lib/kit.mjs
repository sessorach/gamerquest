// For testing a class's kit: a clear floor at level 75 with nothing on it, whatever talents you ask for, and foes where you put them.
import * as g from '../../js/game.js';
import { D } from '../../js/data.js';
import { character, BUILDS } from '../../tools/walls.mjs';
export const { G } = g;
export const ok = (n, c, x = '') => console.log(`${c ? 'ok' : 'FAIL'} ${n}${c ? '' : ' ' + (typeof x === 'string' ? x : JSON.stringify(x))}`);
export function start(cls, bar, tal = {}, { mates = ['mage', 'warrior'], stats = {} } = {}) {
  const classes = [cls, ...mates].slice(0, 3); BUILDS.kit = { ...BUILDS.scholar, name: 'kit', classes, bar, points: Object.fromEntries(classes.map(c => [c, 0])), talents: {} };
  const { s } = character('kit', 'spire', 75, 1); s.talents = {}; s.qabilities = Object.values(D.classes).flatMap(c => c.abilities.filter(a => a.quest).map(a => a.id)); s.totalXp += 50; for (const c in s.xp) s.xp[c] += 50; G.save = s; G.onEnd = () => {}; g.startRun('warren');
  const r = G.run, st = G.stats; Object.assign(st.tal, tal); r.monsters = []; r.items = []; r.stairs = { x: 1, y: 1 };
  Object.assign(st, { maxHp: 1000, maxMana: 99, dodge: 0, crit: 0, armor: 0, healing: 0, manaOnHurt: 0, manaOnSpellHit: 0, spellPct: 0, dmg: [100, 100], spellAll: 10, echo: 0, manaOnKill: 0, healOnKill: 0, lifeLeech: 0 }, stats); r.hp = 1000; r.mana = 50; r.ward = 0;
  const floor = r.map.t[r.p.y * r.map.w + r.p.x]; r.p.x = r.map.w >> 1; r.p.y = r.map.h >> 1; // the middle, so there's always room
  for (let y = r.p.y - 8; y <= r.p.y + 8; y++) for (let x = r.p.x - 8; x <= r.p.x + 8; x++) if (x > 0 && y > 0 && x < r.map.w - 1 && y < r.map.h - 1) r.map.t[y * r.map.w + x] = floor;
  g.updateFov(); const ab = id => st.abilities.find(a => a.id === id);
  // Use an ability, on a foe or in a direction, with the mana for it and nothing recharging.
  const use = (id, t) => { r.mana = Math.max(r.mana, 50); r.cds = {}; return g.useAbility(ab(id), t); };
  const foe = (dx, dy, o = {}, more = {}) => { const hp = o.hp ?? 9999, def = { ...g.foeFor('goblin', 20), damage: [100, 100], armor: 0, dodge: 0, xp: 0, ...o, hp }, m = { id: 'goblin', def, x: r.p.x + dx, y: r.p.y + dy, hp, awake: true, stun: 0, cd: 0, ...more }; r.monsters.push(m); return m; };
  return { r, s, st, ab, use, foe, d: m => Math.max(Math.abs(m.x - r.p.x), Math.abs(m.y - r.p.y)) };
}
