// You never start a floor inside a wall, and nothing ever starts one on your tile, on a summon's tile, or on another monster's, in any dungeon.
const R = new URL('../../', import.meta.url).pathname, fs = await import('fs');
const { D } = await import(R + 'js/data.js');
for (const f of fs.readdirSync(R + 'data')) if (f.endsWith('.json')) D[f.slice(0, -5)] = JSON.parse(fs.readFileSync(R + 'data/' + f));
(await import(R + 'js/scale.js')).stretchDungeons(); // the later dungeons at their real length
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const sv = await import(R + 'js/save.js'), g = await import(R + 'js/game.js');
const bad = {}; let floors = 0;
for (const dun of Object.keys(D.dungeons)) for (let n = 0; n < +(process.env.N || 25); n++) {
  const s = sv.newSave(); for (const k of Object.keys(D.dungeons)) s.clears[k] = 1; g.G.save = s;
  for (const [id, q] of Object.entries(D.quests)) if (JSON.stringify(q.goal || {}).includes(dun)) s.quests[id] = 'active';
  g.startRun(dun); const r = g.G.run;
  for (let fl = 0; fl < r.dungeon.floors.length; fl++) {
    if (fl) { if (!r.stairs) break; r.allies = [{ uid: 'w', name: 'Wolf', hp: 5, max: 5, x: 0, y: 0 }]; r.monsters.length = 0; r.p = { x: r.stairs.x, y: r.stairs.y }; g.interact(); if (r.floor !== fl) break; }
    floors++;
    const on = (a, what) => { if (r.monsters.some(m => m !== a && m.x === a.x && m.y === a.y)) { const k = `${what} in ${dun}`; bad[k] = (bad[k] || 0) + 1; } };
    if (!g.walkable(r.p.x, r.p.y)) { const k = `you in a wall in ${dun}`; bad[k] = (bad[k] || 0) + 1; }
    on(r.p, 'monster on you'); for (const a of r.allies || []) on(a, 'monster on a summon'); for (const m of r.monsters) on(m, 'two monsters');
  }
}
console.log(Object.keys(bad).length ? 'FAIL ' + JSON.stringify(bad) : `ok you start on open ground and nothing shares a tile, over ${floors} floors`);
process.exit(0);
