// Every item, chest, quest-giver and monster on every floor can be reached on foot from where you start the floor.
const R = new URL('../../', import.meta.url).pathname, fs = await import('fs');
const { D } = await import(R + 'js/data.js');
for (const f of fs.readdirSync(R + 'data')) if (f.endsWith('.json')) D[f.slice(0, -5)] = JSON.parse(fs.readFileSync(R + 'data/' + f));
(await import(R + 'js/scale.js')).stretchDungeons(); // the later dungeons at their real length
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const sv = await import(R + 'js/save.js'), g = await import(R + 'js/game.js'), map = await import(R + 'js/map.js');

let bad = 0, tot = 0, ex = null; const kinds = {}; const K = k => kinds[k] = (kinds[k] || 0) + 1;
for (const dun of ['warren', 'briarwood', 'mine', 'grove']) for (let n = 0; n < 20; n++) {
  const s = sv.newSave(); s.clears = { warren: 1, briarwood: 1, mine: 1, grove: 1 }; s.upgrades = ['board']; g.G.save = s;
  for (const [id, q] of Object.entries(D.quests)) if ((q.goal?.dungeon === dun) || JSON.stringify(q.goal || {}).includes(dun)) s.quests[id] = 'active';
  g.startRun(dun); const r = g.G.run;
  for (let fl = 0; fl < r.dungeon.floors.length; fl++) {
  if (fl) { r.p.x = r.stairs.x; r.p.y = r.stairs.y; r.monsters.length = 0; g.interact(); }
  const m = r.map, seen = new Uint8Array(m.w * m.h), q = [[r.p.x, r.p.y]]; seen[r.p.y * m.w + r.p.x] = 1;
  while (q.length) { const [x, y] = q.pop(); for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const a = x + dx, b = y + dy; if (a < 0 || b < 0 || a >= m.w || b >= m.h) continue; const i = b * m.w + a; if (!seen[i] && m.t[i] !== map.WALL && m.t[i] !== 2.5 && g.walkable(a, b) ) { seen[i] = 1; q.push([a, b]); } } }
  for (const it of r.items) { tot++; if (!seen[it.y * m.w + it.x]) { bad++; K('item'); ex ||= { it: Object.keys(it), tile: m.t[it.y * m.w + it.x], at: [it.x, it.y] }; } }
  for (const [k, v] of Object.entries({ chest: r.chest, onpc: r.onpc, npc: r.npc, shrine: r.shrine })) if (v) { let near = false; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (seen[(v.y + dy) * m.w + v.x + dx]) near = true; if (!near) { bad++; K(k); ex ||= { k, at: [v.x, v.y], around: [-1,0,1].map(dy => [-1,0,1].map(dx => m.t[(v.y+dy)*m.w+v.x+dx]).join('')).join('/'), p: [r.p.x, r.p.y], fl } ; } }
  for (const mo of r.monsters) if (!seen[mo.y * m.w + mo.x]) { bad++; K('mon'); ex ||= { mon: mo.def.name, at: [mo.x, mo.y], tile: m.t[mo.y * m.w + mo.x] }; }
  if (r.stairs && !seen[r.stairs.y * m.w + r.stairs.x]) console.log('stairs unreachable');
  }
}
console.log(bad ? 'FAIL unreachable: ' + JSON.stringify(kinds) + ' ' + JSON.stringify(ex) : 'ok every item, chest and quest-giver can be reached, ' + tot + ' items');
// Someone standing on the floor never blocks the only way to the stairs.
let floors = 0, shut = 0;
for (let n = 0; n < 800; n++) {
  const s = sv.newSave(); s.clears = { warren: 1, briarwood: 1, mine: 1, grove: 1 }; s.upgrades = ['board']; g.G.save = s; g.startRun('grove'); const r = g.G.run;
  for (let fl = 0; fl < r.dungeon.floors.length; fl++) {
    if (fl) { r.p.x = r.stairs.x; r.p.y = r.stairs.y; r.monsters.length = 0; g.interact(); }
    if (!r.stairs) continue;
    const m = r.map, seen = new Uint8Array(m.w * m.h), q = [[r.p.x, r.p.y]]; seen[r.p.y * m.w + r.p.x] = 1; floors++;
    while (q.length) { const [x, y] = q.pop(); for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const a = x + dx, b = y + dy, i = b * m.w + a; if (a >= 0 && b >= 0 && a < m.w && b < m.h && !seen[i] && g.walkable(a, b)) { seen[i] = 1; q.push([a, b]); } } }
    if (!seen[r.stairs.y * m.w + r.stairs.x]) shut++;
  }
}
console.log(shut ? `FAIL the way to the stairs was blocked on ${shut} of ${floors} floors` : `ok the stairs can be reached on ${floors} Grove floors`);
