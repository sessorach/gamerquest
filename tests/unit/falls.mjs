// What a fall leaves you with: your rarest find, half the gold, and more of both with Tobin's pockets.
import * as g from '../../js/game.js';
import { makeItem } from '../../js/gear.js';
import { newSave } from '../../js/save.js';
import '../../tools/walls.mjs';
const ok = (c, n, x = '') => console.log(`${c ? 'ok' : 'FAIL'} ${n}${c ? '' : ' ' + x}`), { G } = g;
const of = (lvl, rarity) => { for (;;) { const it = makeItem(lvl, rarity, 0, 'weapon'); if (it.rarity === rarity) return it; } };
function fall({ up = [], gold = 125, bag = [], equip = null } = {}) {
  const s = newSave(1); s.upgrades = up; G.save = s; G.onEnd = () => {}; const mine = of(3, 'rare'); s.equip.weapon = mine;
  G.stats = g.computeStats(s); g.startRun('warren'); const was = s.gold; G.run.gold = gold; G.run.supply = 9; G.run.bag = bag; if (equip) { G.run.bag.push(mine); s.equip.weapon = equip; }
  g.endRun('death'); return { s, r: G.run, mine, gold: s.gold - was, stash: s.stash.map(i => i.uid) };
}
const lo = of(5, 'rare'), hi = of(9, 'rare'), blue = of(40, 'magic'), white = of(50, 'normal');
let f = fall({ bag: [white, lo, blue, hi] });
ok(f.stash.join() === hi.uid, 'the rarest comes home, and the higher level of two as rare'); ok(f.gold === 62, `half the gold, rounded down: ${f.gold}`); ok(!(f.s.supplies?.scrap > 0), 'no supplies');
f = fall({ bag: [white, lo], equip: hi }); ok(f.stash.join() === hi.uid && f.s.equip.weapon.uid === f.mine.uid, 'a find you had equipped counts, and what you came with goes back on');
f = fall({ bag: [], gold: 0 }); ok(!f.stash.length && f.gold === 0, 'nothing found, nothing kept');
f = fall({ up: ['pocket'], bag: [white, lo, blue, hi], gold: 100 }); ok(f.stash.join() === [hi.uid, lo.uid].join() && f.gold === 65, `Hidden pocket: two and 65%: ${f.gold}`);
f = fall({ up: ['pocket', 'pocket2'], bag: [white, lo, blue, hi], gold: 100 }); ok(f.stash.join() === [hi.uid, lo.uid, blue.uid].join() && f.gold === 75, `False-bottomed bag: three and 75%: ${f.gold}`);
