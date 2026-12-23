// What a unique's worth: the ten builds from walls.mjs go down the Delve on Idle with it on over the rare they'd have, and how deep they get is
// averaged. 'none' is the rares by themselves, to compare to.
//   node tools/uniques.mjs <level> <trips> <id[;id...]>        a+b puts two on together. BUILDS=shield,knives for some of the builds.
//   SET='gear.uniques.martyr.stats.wardOnHurt.p=4' tries a number without editing data/.
// It says the average level, each build's, and the damage done by anything with a name of its own. Two or three trips is a minute or
// two for one, and good to about a level. An offhand only goes on the two builds that carry one, so compare it to those two.
// For all of them: list the ids and give them to xargs -P 4 -n 1.
import { character, BUILDS } from './walls.mjs';
import { idleRun } from './idlerun.mjs';
import { D } from '../js/data.js';
import { levelAt } from '../js/delve.js';
import * as gear from '../js/gear.js';
const L = +process.argv[2] || 80, N = +process.argv[3] || 2, sets = (process.argv[4] || 'none').split(';'), ids = process.env.BUILDS ? process.env.BUILDS.split(',') : Object.keys(BUILDS);
const at = Object.keys(D.dungeons).filter(d => D.dungeons[d].levels[0] <= L).at(-1), from = Math.max(0, Math.floor((L - 10) / 10) * 10) * D.delve.perLevel + 1, avg = a => a.reduce((x, y) => x + y, 0) / a.length;
for (const set of sets) {
  const all = [], each = [], share = {}, put = set === 'none' ? [] : set.split('+');
  for (const id of ids) {
    const deep = [];
    for (let i = 0; i < N; i++) {
      const { s } = character(id, at, L, i % 4), on = put.map(u => gear.makeUnique(u, L)).filter(it => !(it.slot === 'offhand' && gear.twoHanded(s.equip.weapon)));
      if (put.length && !on.length) break;
      for (const it of on) s.equip[it.slot] = it;
      s.delve = { v: 2, best: 0, cleared: 0, ladder: from - 1, from, runs: 0, log: [] };
      const { r } = idleRun(s, 'delve', { potHp: '40', potMp: '20' }, { cap: 60000 }), sum = Object.values(r.did.damage).reduce((a, b) => a + b, 0) || 1;
      deep.push(levelAt(from + r.floor)); for (const [k, v] of Object.entries(r.did.damage)) if (/^[A-Z]/.test(k)) share[k] = (share[k] || 0) + v / sum;
    }
    all.push(...deep); each.push(deep.length ? avg(deep).toFixed(0) : '-');
  }
  console.log(`${set.padEnd(28)} ${avg(all).toFixed(1)}  ${each.join(' ')}  ${Object.entries(share).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, v]) => `${k} ${Math.round(100 * v / all.length)}%`).join(', ')}`);
}
