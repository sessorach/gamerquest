const R = new URL('../../', import.meta.url).pathname, fs = await import('fs');
const { D, FILES } = await import(R + 'js/data.js');
for (const f of FILES) D[f] = JSON.parse(fs.readFileSync(R + 'data/' + f + '.json', 'utf8'));
const rg = await import(R + 'js/ridge.js'), sv = await import(R + 'js/save.js');
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('ok', m); };
for (const m of D.ridge.maps) {
  const g = rg.gridOf(m), ps = rg.pathsOf(m), key = ([x, y]) => x + ',' + y, onPath = new Set(ps.flat().map(key));
  ok(g.length === m.size[1] && g.every(r => r.length === m.size[0]), `${m.id} grid is ${m.size}`);
  // a track never runs alongside itself: every path tile has at most two path neighbours, except where two tracks join
  const nb = ([x, y]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => onPath.has((x + dx) + ',' + (y + dy))).length;
  const crowded = [...onPath].map(k => k.split(',').map(Number)).filter(t => nb(t) > 2);
  ok(crowded.length <= ps.length - 1, `${m.id} tracks don't touch themselves (${JSON.stringify(crowded)})`);
  ok(ps.every(p => p.every((t, i) => !i || Math.abs(t[0] - p[i - 1][0]) + Math.abs(t[1] - p[i - 1][1]) === 1)), `${m.id} tracks are continuous`);
  ok(m.pads.every(p => !onPath.has(key(p)) && p[0] >= 0 && p[1] >= 0 && p[0] < m.size[0] && p[1] < m.size[1]), `${m.id} pads are off the track and on the map`);
  ok(new Set(m.pads.map(key)).size === m.pads.length, `${m.id} pads are unique`);
  ok(m.pads.length >= m.limit + 4, `${m.id} has ${m.pads.length} pads for ${m.limit} towers`);
  ok(!!m.feature, `${m.id} has a feature: ${m.feature}`);
}
ok(D.ridge.maps[0].limit === 6 && D.ridge.maps.at(-1).limit === 20, 'limits run 6 to 20');
const paid = new Set(D.ridge.maps.flatMap(m => m.levels.flatMap(l => l.pays))); ok(paid.has('peat') && !paid.has('stormglass'), 'pays cover supplies through the Fen: ' + [...paid].join(' '));
const t = sv.newSave(); t.clears = { warren: 1, briarwood: 1, mine: 1 }; t.supplies = { scrap: 100, timber: 100, ore: 60 };
ok(!rg.mapOpen(t, D.ridge.maps[0]) && (rg.ridgeOf(t).bought = { lane: true }) && rg.mapOpen(t, D.ridge.maps[0]) && !rg.levelOpen(t, D.ridge.maps[0], 1), 'Sheep Lane level 1 opens after Greyvein once paid for, level 2 waits');
ok(rg.buyTower(t, 'archer') && rg.buyTower(t, 'archer') && rg.buyCost(t, 'archer').scrap === 8, 'copies cost the same');
t.supplies.ingots = 10; ok(rg.upgrade(t, 0) && t.ridge.towers[0].lvl === 1 && t.ridge.towers[1].lvl === 0, 'upgrade is per copy');
const m0 = D.ridge.maps[0]; const f0 = rg.simulate(t, m0, {}, 0); const res = rg.settle(t, f0); ok(res.held < 5 && !f0.won, 'no towers loses'); ok(Object.values(f0.through).reduce((a, b) => a + b, 0) === f0.leaks, 'and it counts what got through');
const fake = { map: 'lane', lvl: 0, held: 5, won: true, leaks: 0, earn: 0 }; const r2 = rg.settle(t, fake); console.log(r2);
ok(t.ridge.best.lane === 0 && t.ridge.clean['lane:0'] && r2.lines.length === 2, 'first hold and clean hold pay bonuses');
{ // Try again isn't a free tap: once a repeat's paid, the next one waits for a dungeon floor
  const was = () => t.supplies.scrap; t.clock = 10; let a = was(); rg.settle(t, fake); ok(was() > a, 'a repeat pays'); a = was(); const again = rg.settle(t, fake); ok(was() === a && /clear a dungeon floor/.test(again.lines[0]), 'the one straight after doesn\'t, and says why');
  rg.settle(t, { ...fake, lvl: 1, held: 2, won: false }); ok(was() === a, 'nor does losing the next level on purpose'); t.clock++; rg.settle(t, fake); ok(was() > a, 'until you\'ve cleared a floor');
  a = was(); rg.settle(t, { ...fake, lvl: 1 }); ok(was() > a, 'a first hold always pays'); t.ridge.best.lane = 0; delete t.ridge.clean['lane:1']; }
t.clears.grove = 1; ok(rg.levelOpen(t, m0, 1), 'level 2 opens after holding level 1 and clearing the Grove');
t.upgrades = ['chorewheel', 'choreridge']; t.ridge.watchMap = 'lane'; const before = t.supplies.scrap;
const lines = rg.ridgeTick(t, 25); ok(lines.length && t.supplies.scrap > before && t.ridge.prog === 5, 'watch pays every 10 floors: ' + lines);

t.chores = { choreridge: false }; const b2 = t.supplies.scrap; rg.ridgeTick(t, 30); ok(t.supplies.scrap === b2, 'switched-off horn pays nothing');
const old = { ...t.ridge, watch: true }; const u = sv.newSave(); u.ridge = old; u.upgrades = []; rg.ridgeOf(u); ok(u.upgrades.includes('choreridge') && !u.ridge.watch, 'an old hired lookout becomes the horn');
for (const [k, d] of Object.entries(D.ridge.towers)) ok(d.up.length === d.levels.length && d.up.every(c => Object.keys(c).every(x => D.buildings.supplies[x])), `${k}: ${d.up.length} upgrades, all real supplies`);
ok(D.ridge.towers.archer.up.length === 8 && D.ridge.towers.stormrod.up.length === 3, 'early towers go deeper than late ones');
const a8 = rg.statsOf({ type: 'archer', lvl: 8 }), a0 = rg.statsOf({ type: 'archer', lvl: 0 }); ok(a8.dmg > a0.dmg * 8, `a top archer hits much harder (${a0.dmg} to ${a8.dmg})`);
console.log(bad ? `${bad} FAIL` : 'all ok');
// bosses: every map's last level has one, and only the right towers hurt it
ok(D.ridge.maps.every(m => m.levels.at(-1).boss && m.levels.at(-1).waves.at(-1)[m.levels.at(-1).boss] === 1), 'every map has a boss on its last level');
{ const gap = D.ridge.maps.find(m => m.id === 'gap'), w = sv.newSave(); rg.ridgeOf(w).towers = Array.from({ length: 20 }, () => ({ type: 'archer', lvl: 8 }));
  const pads = Object.fromEntries(gap.pads.slice(0, 20).map((p, i) => [p.join(','), i])); const f = rg.newFight(gap, pads, w, 39);
  f.queue = []; f.started = true; f.wave = 99; f.gobs = [{ k: 'wyrm', hp: 50, max: 50, pos: 5, psn: 0, pt: 0, stun: 0, pi: 0 }];
  for (let i = 0; i < 200 && !f.done; i++) rg.step(w, f);
  ok(f.leaks === 1 && f.lives <= 0, 'archers can\'t touch the Storm Wyrm, and letting a boss through loses the fight'); }
console.log(bad ? `${bad} FAIL` : 'all ok');
// 40 levels a map, 10 per dungeon; the new supply only on a tier's last level
ok(D.ridge.maps.every(m => m.levels.length === 40), 'forty levels a map');
ok(D.ridge.maps.every(m => [0, 1, 2, 3].every(t => m.levels.filter(l => l.tier === t).length === 10 && new Set(m.levels.filter(l => l.tier === t).map(l => l.after)).size === 1)), 'ten levels per dungeon');
ok(D.ridge.maps.every(m => m.levels.every((l, L) => l.step === 9 || L === 0 || l.tier === 0 || l.pays.every(k => m.levels[L - 1].pays.includes(k) || m.levels[(l.tier) * 10 - 1].pays.includes(k)))), 'new supplies only on a tier\'s last level');
{ const s2 = sv.newSave(); s2.clears = { mine: 1 }; const lane = D.ridge.maps[0]; rg.ridgeOf(s2).bought = { lane: true }; ok(rg.levelOpen(s2, lane, 0) && !rg.levelOpen(s2, lane, 1), 'one level at a time'); rg.ridgeOf(s2).best.lane = 8; ok(rg.levelOpen(s2, lane, 9) && !rg.levelOpen(s2, lane, 10), 'next tier waits for its dungeon'); }
{ const o = sv.newSave(); o.ridge = { towers: [], best: { lane: 1 }, clean: { 'lane:1': true } }; const r = rg.ridgeOf(o); ok(r.best.lane === 19 && r.clean['lane:19'] && rg.ridgeOf(o).best.lane === 19, 'old 4-level saves map to the end of each tier, once'); }
{ const names = D.ridge.maps.map(m => new Set(m.levels.slice(0, 10).map(l => l.name))); ok(names.every(n => n.size === 10) && names.every((n, i) => names.every((o, j) => i === j || [...n].every(x => !o.has(x)))), 'each map has its own ten raids');
  ok(D.ridge.maps.every(m => m.levels.some(l => l.limit < m.limit) && m.levels.some(l => l.lives < 10) && m.levels.some(l => l.gap === 0)), 'every map has fewer-towers, fewer-lives and packed raids');
  const f = rg.newFight(D.ridge.maps[0], {}, sv.newSave(), D.ridge.maps[0].levels.findIndex(l => l.lives)); ok(f.lives === 5, 'a level can set its own lives'); }
ok(D.ridge.maps.every(m => m.levels[19].boss && m.levels[19].waves.at(-1)[m.levels[19].boss] === 1 && D.ridge.goblins[m.levels[19].boss].boss) && new Set(D.ridge.maps.map(m => m.levels[19].boss)).size === 4, 'a smaller boss on every map\'s level 20');
ok(D.ridge.maps.every(m => [9, 19, 29, 39].every(L => m.levels[L].boss && m.levels[L].waves.at(-1)[m.levels[L].boss] === 1)) && new Set(D.ridge.maps.flatMap(m => [9, 19, 29, 39].map(L => m.levels[L].boss))).size === 16, 'a boss every ten levels, sixteen different');
ok(D.ridge.maps.every(m => m.levels[9].payMult < m.levels[19].payMult && m.levels[19].payMult < m.levels[29].payMult && m.levels[29].payMult < m.levels[39].payMult), 'boss levels pay more the deeper they are');
{ const u = sv.newSave(); u.clears = { mine: 1, grove: 1, underways: 1 }; const [lane, stile] = D.ridge.maps;
  ok(!rg.mapOpen(u, stile) && rg.whyShut(u, stile, 0).includes('Sheep Lane'), 'next map waits for the last one to be held');
  rg.ridgeOf(u).best.lane = 39; ok(!rg.mapOpen(u, stile) && !rg.canBuyMap(u, stile), 'and then it has to be paid for');
  u.supplies = { contraband: 40, ore: 20 }; u.gold = 3000; ok(rg.buyMap(u, stile) && rg.mapOpen(u, stile) && u.gold === 0 && !u.supplies.contraband, 'paying opens it');
  const o = sv.newSave(); o.clears = { underways: 1 }; o.ridge = { towers: [], best: { lane: 39, stile: 3 }, clean: {}, v: 2 }; ok(rg.mapBought(o, stile), 'a map you already played counts as open'); }
{ const late = sv.newSave(); late.clears = Object.fromEntries(Object.keys(D.dungeons).map(k => [k, 1])); late.gold = 1e6; late.supplies = Object.fromEntries(Object.keys(D.buildings.supplies).map(k => [k, 9999]));
  rg.ridgeOf(late); ok(!rg.buyTower(late, 'stormrod'), 'a late tower waits for its ridge levels, whatever you can pay');
  ok(rg.buyTower(late, 'archer') && !rg.upgrade(late, 0), 'even an Ore upgrade waits until Sheep Lane is open');
  late.ridge.bought = { lane: true }; ok(rg.upgrade(late, 0) && !rg.upgrade(late, 0), 'then the Ore upgrade goes through; the Heartwood one waits for level 10');
  ok(/ridge levels opened by/.test(rg.gateText(rg.upCost(rg.ridgeOf(late).towers[0]))), 'and it says what to reach');
  late.ridge.best.lane = 9; ok(rg.upgrade(late, 0), 'reaching the next ridge levels opens the next upgrade'); }
console.log(bad ? `${bad} FAIL` : 'all ok');
