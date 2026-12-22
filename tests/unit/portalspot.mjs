// A boss that falls on a wayside shrine: the way home opens beside it, so Enter (and Idle) can still leave.
import fs from 'fs';
const R = new URL('../../', import.meta.url).pathname; globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { D } = await import(R + 'js/data.js'); for (const f of fs.readdirSync(R + 'data')) if (f.endsWith('.json')) D[f.slice(0, -5)] = JSON.parse(fs.readFileSync(R + 'data/' + f));
(await import(R + 'js/scale.js')).stretchDungeons();
const g = await import(R + 'js/game.js'), { newSave } = await import(R + 'js/save.js'), { autoChoice } = await import(R + 'js/auto.js'), { G } = g;
let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log(c ? 'ok' : 'FAIL', m); };
let apart = 0, home = 0; const N = 12;
for (let i = 0; i < N; i++) {
  const s = newSave(); s.totalXp = g.xpFor(100); s.clears = { frostfang: 1 }; G.save = s; G.stats = g.computeStats(s); g.startRun('frostfang'); const r = G.run;
  while (r.floor < r.dungeon.floors.length - 1) { r.hp = G.stats.maxHp; r.p = { ...r.stairs }; g.interact(); }
  const b = r.monsters.find(m => m.def.boss); r.monsters = [b]; r.items = []; r.altar = { x: b.x, y: b.y, offer: Object.keys(D.boons.boons).slice(0, 3) };
  const [dx, dy] = g.DIRS.find(([x, y]) => g.walkable(b.x + x, b.y + y)); r.p = { x: b.x + dx, y: b.y + dy }; b.def.summon = null; b.def.dodge = 0;
  for (let k = 0; k < 60 && !r.portal; k++) { b.hp = 1; r.hp = G.stats.maxHp; g.move(b.x - r.p.x, b.y - r.p.y); }
  if (r.portal && !(r.portal.x === r.altar.x && r.portal.y === r.altar.y)) apart++;
  for (let n = 0; n < 3000 && !r.over; n++) { const c = autoChoice({}, null, {}, true); if (c.stop) break; if (c.step === 'enter') g.interact(); else g.move(...c.step); r.boonPick = null; r.monsters = []; }
  if (r.over && r.hp > 0) home++;
}
ok(apart === N, `the way home is off the shrine's tile (${apart} of ${N})`); ok(home === N, `and Idle goes home (${home} of ${N})`);
console.log(bad ? `${bad} FAIL` : 'all ok'); process.exit(bad ? 1 : 0);
