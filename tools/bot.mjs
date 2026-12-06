// Plays the Goblin Warren with a simple bot to check difficulty, from a fresh
// save until the first clear. Usage: node tools/bot.mjs [campaigns]
// SET="monsters.goblin.hp=12;tuning.manaPerKill=1" tries numbers without editing data.
import fs from 'fs';
const ROOT = new URL('../', import.meta.url).pathname;
globalThis.localStorage = { getItem: () => null, setItem: () => {} };
const { D } = await import(ROOT + 'js/data.js');
for (const n of ['tuning','classes','monsters','dungeons','items']) D[n] = JSON.parse(fs.readFileSync(`${ROOT}data/${n}.json`));
// SET='monsters.goblin.hp=12;tuning.manaPerKill=1' overrides data for one run
for (const kv of (process.env.SET||'').split(';').filter(Boolean)) { const [path, v] = kv.split('='); const ks = path.split('.'); let o = D; for (const k of ks.slice(0,-1)) o = o[k]; o[ks.at(-1)] = JSON.parse(v); }
const g = await import(ROOT + 'js/game.js');
const { newSave } = await import(ROOT + 'js/save.js');
const { G, DIRS } = g;

function bfs(r, from, goal) { // first step toward nearest tile satisfying goal, over seen walkable tiles
  const m = r.map, idx = (x, y) => y * m.w + x, prev = new Int32Array(m.w * m.h).fill(-1), q = [idx(from.x, from.y)];
  prev[q[0]] = q[0];
  for (let h = 0; h < q.length; h++) {
    const i = q[h], x = i % m.w, y = (i / m.w) | 0;
    if (h > 0 && goal(x, y)) { let j = i; while (prev[j] !== q[0]) j = prev[j]; return [j % m.w - from.x, ((j / m.w) | 0) - from.y]; }
    for (const [dx, dy] of DIRS) { const nx = x + dx, ny = y + dy, j = idx(nx, ny);
      if (g.walkable(nx, ny) && r.seen[j] && prev[j] < 0 && !g.monAt(nx, ny)) { prev[j] = i; q.push(j); } }
  }
  return null;
}
function turn() {
  const r = G.run, st = G.stats, p = r.p, ab = id => st.abilities.find(a => a.id === id);
  const ready = a => a && !a.locked && !(r.cds[a.id] > 0) && r.mana >= a.mana;
  if (r.hp < st.maxHp * 0.35 && r.pack.health > 0) return g.usePotion('health');
  if (r.hp < st.maxHp * 0.45 && ready(ab('secondwind'))) return g.useAbility(ab('secondwind'));
  const vis = r.monsters.filter(m => r.vis[m.y * r.map.w + m.x]);
  const adj = vis.filter(m => Math.abs(m.x - p.x) <= 1 && Math.abs(m.y - p.y) <= 1);
  if (adj.length >= 2 && ready(ab('cleave'))) return g.useAbility(ab('cleave'));
  if (adj.length) {
    const t = adj.sort((a, b) => b.def.hp - a.def.hp)[0];
    if (ready(ab('bash')) && t.hp > 5) return g.useAbility(ab('bash'), [t.x - p.x, t.y - p.y]);
    return g.move(t.x - p.x, t.y - p.y);
  }
  if (vis.length) {
    for (const t of vis) { const dx = t.x - p.x, dy = t.y - p.y;
      if ((dx === 0 || dy === 0 || Math.abs(dx) === Math.abs(dy))) {
        const d = [Math.sign(dx), Math.sign(dy)], dist = Math.max(Math.abs(dx), Math.abs(dy));
        if (dist <= 5 && ready(ab('charge'))) { const before = r.p; if (g.useAbility(ab('charge'), d)) return true; }
        if (dist <= 5 && ready(ab('throw'))) { if (g.useAbility(ab('throw'), d)) return true; }
      } }
    const s = bfs(r, p, (x, y) => vis.some(m => Math.abs(m.x - x) <= 1 && Math.abs(m.y - y) <= 1));
    if (s) return g.move(...s);
    return g.wait();
  }
  if (r.portal) { if (p.x === r.portal.x && p.y === r.portal.y) return g.interact(); const s = bfs(r, p, (x, y) => x === r.portal.x && y === r.portal.y); if (s) return g.move(...s); }
  const item = r.items.find(i => r.seen[i.y * r.map.w + i.x]);
  if (item) { const s = bfs(r, p, (x, y) => r.items.some(i => i.x === x && i.y === y)); if (s) return g.move(...s); }
  const m = r.map, frontier = (x, y) => DIRS.some(([dx, dy]) => { const nx = x + dx, ny = y + dy; return nx >= 0 && ny >= 0 && nx < m.w && ny < m.h && !r.seen[ny * m.w + nx]; });
  // explore unseen first (find more loot/xp), then stairs
  const s = bfs(r, p, frontier);
  if (s) return g.move(...s);
  if (r.stairs) { if (p.x === r.stairs.x && p.y === r.stairs.y) return g.interact(); const s2 = bfs(r, p, (x, y) => x === r.stairs.x && y === r.stairs.y); if (s2) return g.move(...s2); }
  // monsters asleep out of sight somewhere: hunt
  return g.wait();
}
function run() {
  let ended = null; G.onEnd = k => ended = k;
  g.startRun('warren');
  let n = 0, stuck = 0;
  let lastFloor=-1;
  const startPots = G.run.pack.health;
  while (!ended && n++ < 4000) {
    if (G.run.floor!==lastFloor){ lastFloor=G.run.floor; (globalThis.FL[lastFloor] ||= []).push([G.run.hp/G.stats.maxHp, G.run.mana/G.stats.maxMana]); }
    turn();
  }
  globalThis.POT.push(startPots + (G.run.found.health||0) - G.run.pack.health);
  return { ended: ended || 'timeout', floor: G.run.floor + 1, turns: n, kills: G.run.kills, potionsLeft: G.run.pack.health };
}
globalThis.FL={}; globalThis.POT=[];
const CAMPAIGNS = +process.argv[2] || 200;
const firstRun = { death: 0, victory: 0, timeout: 0 }, deathFloor = {}, runsToWin = [], lvls = [];
for (let c = 0; c < CAMPAIGNS; c++) {
  G.save = newSave();
  for (let k = 1; k <= 30; k++) {
    // between runs: buy health potions with gold, keep at least 3
    while (G.save.gold >= 15 && G.save.potions.health < 4) { G.save.gold -= 15; G.save.potions.health++; }
    const res = run();
    if (k === 1) { firstRun[res.ended]++; if (res.ended === 'death') deathFloor[res.floor] = (deathFloor[res.floor] || 0) + 1; }
    if (res.ended === 'victory') { runsToWin.push(k); lvls.push(Object.entries(G.save.xp).map(([id, x]) => g.levelFor(x)).join('/')); break; }
  }
}
const avg = a => (a.reduce((s, x) => s + x, 0) / a.length).toFixed(2);
console.log('first run:', firstRun, 'death floor on first run:', deathFloor);
console.log('runs to first clear: avg', avg(runsToWin), 'dist', runsToWin.reduce((o, k) => (o[k] = (o[k] || 0) + 1, o), {}), 'never in 30:', CAMPAIGNS - runsToWin.length);
console.log('levels (adv/fighter) at first clear, sample:', lvls.slice(0, 12).join(' '));

for (const f in FL) console.log('floor', +f+1, 'arrive hp%', avg(FL[f].map(x=>x[0]*100)), 'mana%', avg(FL[f].map(x=>x[1]*100)));
console.log('health potions used per run', avg(POT));
