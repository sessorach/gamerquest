// The late dungeons' 'tough' (Health and damage, never XP), and Idle leaving each boss to you the first time.
import fs from 'fs';
const R = new URL('../../', import.meta.url).pathname; globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { D } = await import(R + 'js/data.js'); for (const f of fs.readdirSync(R + 'data')) if (f.endsWith('.json')) D[f.slice(0, -5)] = JSON.parse(fs.readFileSync(R + 'data/' + f));
(await import(R + 'js/scale.js')).stretchDungeons();
const g = await import(R + 'js/game.js'), { newSave } = await import(R + 'js/save.js'), { autoChoice, bossIsYours } = await import(R + 'js/auto.js'), { G } = g;
let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log(c ? 'ok' : 'FAIL', m); };
const fresh = () => { const s = newSave(); s.totalXp = g.xpFor(100); G.save = s; G.stats = g.computeStats(s); return s; };
const lastFloor = (id, clears = {}) => { const s = fresh(); s.clears = { ...s.clears, ...clears }; g.startRun(id); const r = G.run; while (r.floor < r.dungeon.floors.length - 1) { r.hp = G.stats.maxHp = 9999; r.p = { ...r.stairs }; g.interact(); } return r; };

for (const [id, foe] of [['fen', 'drowned'], ['frostfang', 'troll'], ['deepvault', 'keeper'], ['gate', 'patron']]) {
  fresh(); g.startRun(id); const d = D.dungeons[id], t = d.tough, L = d.levels[1], base = g.foeFor(foe, L, { dungeon: {} }), now = g.foeFor(foe, L);
  ok(t && now.hp === Math.round(base.hp * t[0]) && now.damage[1] === Math.round(base.damage[1] * t[1]) && now.xp === base.xp, `${d.name}: ${foe} ${base.hp} Health and ${base.damage} damage, now ${now.hp} and ${now.damage}, same XP`);
  const hard = g.foeFor(foe, L, { dungeon: d, hard: 105 }); ok(hard.hp > now.hp && hard.damage[1] > now.damage[1], `and Hard is harder still (${hard.hp}, ${hard.damage})`);
}
for (const id of ['warren', 'cinderdeep', 'bastion', 'spire']) ok(!D.dungeons[id].tough, `${id} is as it was`);

let r = lastFloor('gate'); const kills = r.kills;
ok(autoChoice({}, null, {}, true).stop === 'boss', "Idle stops on the Patron's floor");
ok(r.floor === D.dungeons.gate.floors.length - 1 && r.kills === kills && r.monsters.some(m => m.id === 'patron'), 'with the Patron still there');
ok(!autoChoice({}, null, {}, false).stop, 'Auto still helps');
r.monsters = r.monsters.filter(m => !m.def.boss); ok(autoChoice({}, null, {}, true).stop !== 'boss', "once they're dead, Idle finishes the floor");
lastFloor('gate', { gate: 1 }); ok(autoChoice({}, null, {}, true).stop !== 'boss', "after the first clear, Idle doesn't stop");
for (const id of Object.keys(D.dungeons)) { const stops = c => { lastFloor(id, { [id]: c }); return autoChoice({}, null, {}, true).stop === 'boss'; }; ok(stops(0) && !stops(1), `${D.dungeons[id].name}: Idle stops at the boss the first time, and only then`); }
fresh(); g.startRun('fen'); ok(autoChoice({}, null, {}, true).stop !== 'boss', 'and it plays the floors above by itself');
r = lastFloor('deepvault'); r.dungeonId = 'delve'; r.delve = { from: 1, plan: [] }; ok(!bossIsYours(), "a boss down the Delve doesn't count");
delete r.delve; r.dungeonId = 'fen'; r.arena = {}; ok(!bossIsYours(), "nor one at the Showground");
console.log(bad ? `${bad} FAIL` : 'all ok'); process.exit(bad ? 1 : 0);
