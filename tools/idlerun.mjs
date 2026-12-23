// One dungeon run the way Idle plays it, for tools/replay.mjs and tools/walls.mjs.
// Load D first (every data file, then stretchDungeons).
import * as g from '../js/game.js';
import { autoChoice, autoStep, autoList } from '../js/auto.js';
const { G } = g;

// Plays 's' (a save) through a dungeon. Gives back the finished run and the lowest its Health got, as a share.
// If it's still going after 'cap' turns something's stuck, so it says what the last few turns were on stderr.
export function idleRun(s, dungeon, settings = {}, { cap = 25000, until = () => false } = {}) {
  Object.assign(s.potions, { health: 3, mana: 2 });
  G.save = s; G.stats = g.computeStats(s); g.startRun(dungeon);
  const r = G.run, bar = g.barAbilities(s, G.stats).filter(Boolean), on = bar.map(a => a.id), ids = autoList(s, bar, G.stats.abilities).filter(id => on.includes(id));
  let lo = 1, refused = 0, tail = [];
  for (let n = 0; n < cap && !r.over && refused < 30 && !until(r); n++) {
    const c = autoChoice({ ...settings, potHp: settings.potHp || '40' }, ids, s.autoConds || {}, true); if (c.stop) break;
    if (n > cap - 14) tail.push(`  at ${r.p.x},${r.p.y} hp ${r.hp}/${G.stats.maxHp} mp ${Math.floor(r.mana)}: ${c.potion || c.ability?.id || (c.shot ? 'shoot' : 'step ' + JSON.stringify(c.step))} | ${r.monsters.filter(m => r.vis[m.y * r.map.w + m.x]).map(m => `${m.def.name} ${m.hp}/${m.def.hp} at ${m.x},${m.y}${m.awake ? '' : ' asleep'}`).join('; ')}`);
    const step = x => x === 'enter' ? g.interact() : Array.isArray(x) && g.move(x[0], x[1]);
    let ok = c.potion ? g.usePotion(c.potion) : c.ability ? g.useAbility(c.ability, c.dir) : c.shot ? g.shootAt(c.shot) : step(c.step);
    if (!ok && !c.step && !r.over) ok = step(autoStep(true));
    refused = ok ? 0 : refused + 1; r.fx = []; if (r.boonPick) { r.boonPick = null; refused++; }
    if (r.hp > 0) lo = Math.min(lo, r.hp / G.stats.maxHp);
  }
  if (tail.length && !r.over) console.error(`stuck: ${dungeon} floor ${r.floor + 1}, ${s.active}, stairs ${JSON.stringify(r.stairs)}\n${tail.join('\n')}`);
  return { r, lo };
}
