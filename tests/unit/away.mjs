// What a stretch of Repeat adds up to, and a Handcart letting the road's own workshop at the materials.
const R = new URL('../../', import.meta.url).pathname, fs = await import('fs');
const { D } = await import(R + 'js/data.js');
for (const f of fs.readdirSync(R + 'data')) if (f.endsWith('.json')) D[f.slice(0, -5)] = JSON.parse(fs.readFileSync(R + 'data/' + f));
(await import(R + 'js/scale.js')).stretchDungeons();
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const g = await import(R + 'js/game.js'), sv = await import(R + 'js/save.js'), a = await import(R + 'js/away.js'), fx = await import(R + 'js/factory.js'), f = await import(R + 'js/farm.js');
const ok = (c, m) => { console.log(c ? 'ok' : 'FAIL', m); if (!c) process.exitCode = 1; };
const run = (n, items) => ({ dungeon: { name: n }, bag: Array(items).fill({}), kept: [{}] }); // a fall keeps the one
{ const s = sv.newSave(); s.gold = 500; s.totalXp = g.xpFor(20); s.supplies = { rime: 10, fish: 60 }; const m = a.markAway(s);
  s.gold += 12300; s.totalXp = g.xpFor(23); s.supplies.rime += 1200; s.supplies.relics = 4; s.supplies.fish -= 50;
  for (let i = 0; i < 9; i++) a.tallyAway(m, run('The Deepvault', 8), 'victory'); a.tallyAway(m, run('The Deepvault', 5), 'death');
  s.buildings = [{ uid: 1, id: 'fitter', x: 5, y: 20, in: {}, out: {} }, { uid: 2, id: 'fitter', x: 6, y: 20, in: {}, out: {} }, { uid: 3, id: 'icehouse', x: 7, y: 20, in: { rime: 6, fish: 9 }, out: { coldstore: 12 } }, { uid: 4, id: 'icehouse', x: 8, y: 20, in: { rime: 6, fish: 9 }, out: {} }];
  const { title, lines: l } = a.awayLines(s, m); ok(title === '10 runs of The Deepvault', title);
  ok(/^9 cleared, fell once\. 12,300 gold, [\d,]+ XP \(level 20 to 23\) and 73 items\.$/.test(l[0]), l[0]); ok(l[1] === 'Gained 1,200 Rime, 4 Relics.', l[1]); ok(l[2] === 'Used 50 Fish.', l[2]);
  ok(l[3] === 'Workshops that ran dry or filled up: 2 × Fitter (out of Steel and Ingots), Icehouse (full).', l[3]); }
{ const s = sv.newSave(), m = a.markAway(s); a.tallyAway(m, run('The Briarwood', 1), 'victory'); a.tallyAway(m, run('Greyvein Mine', 0), 'victory'); const { title, lines: l } = a.awayLines(s, m); ok(title === '2 runs' && l.length === 1 && l[0] === '2 cleared. 0 gold, 0 XP and 1 item.', `two places, nothing much: ${title}: ${l}`); }
// The last road wants Relics and Restored Relics. On Auto the Restorer gets the Relics until there are enough restored ones.
{ const s = sv.newSave(), ks = Object.keys(D.dungeons); s.clears = Object.fromEntries(ks.slice(0, ks.indexOf('deepvault') + 1).map(k => [k, 1])); s.upgrades = ['hoe', ...ks.map(k => D.dungeons[k].way).filter(w => w && w !== 'waygate')];
  s.buildings = [{ uid: 1, id: 'handcart', x: 5, y: 20 }, { uid: 2, id: 'restorer', x: 6, y: 20, dir: 1, in: {}, out: {}, prog: 0 }, { uid: 3, id: 'storehouse', x: 7, y: 20 }];
  const c = s.buildings[0], o = s.buildings[1], cost = fx.nextRoad(s).cost, make = Object.keys(D.buildings.buildings.restorer.converts.out)[0]; s.supplies = Object.fromEntries(Object.keys(D.buildings.buildings.restorer.converts.in).map(k => [k, 300]));
  ok(fx.keepOf(s, c, 'relics') === cost.relics && fx.keepOf(s, c, 'relics', o) === 0, `keeps ${cost.relics} Relics, but not from the Restorer`);
  for (let i = 0; i < 40 && (s.supplies[make] || 0) < cost[make]; i++) { f.farmTick(s, 10, () => 0.5); for (const k of Object.keys(D.buildings.buildings.restorer.converts.in)) s.supplies[k] = Math.max(s.supplies[k], 300); }
  ok(s.supplies[make] >= cost[make], `so it makes the ${cost[make]} the road needs: ${s.supplies[make]}`); ok(fx.keepOf(s, c, 'relics', o) === cost.relics, 'then the Relics are held back again');
  fx.setKeep(c, 'relics', '500'); s.supplies[make] = 0; ok(fx.keepOf(s, c, 'relics', o) === 500, 'your own number always counts'); }
// The causeway wants Fittings, and Fittings want Ingots, so the Smelter's in on it too. The Toolworks isn't.
{ const s = sv.newSave(), ks = Object.keys(D.dungeons); s.clears = Object.fromEntries(ks.slice(0, ks.indexOf('bastion') + 1).map(k => [k, 1])); s.upgrades = ['hoe', 'waybastion'];
  const mk = (uid, id, x) => ({ uid, id, x, y: 20, dir: 1, in: {}, out: {}, prog: 0 }); s.buildings = [mk(1, 'handcart', 5), mk(2, 'smelter', 6), mk(3, 'fitter', 8), mk(4, 'toolworks', 10)]; s.supplies = { steel: 400, ore: 60, timber: 60 };
  const [c, sm, fi, tw] = s.buildings, part = o => fx.roadPart(s, o), cost = fx.nextRoad(s).cost; ok(cost.fittings > 0 && part(fi) && part(sm) && !part(tw), 'the Fitter and the Smelter behind it are part of the road, the Toolworks is not');
  s.supplies.ingots = 5; ok(fx.keepOf(s, c, 'ingots', tw) >= 18 && fx.keepOf(s, c, 'ingots', fi) === 0, 'and the Ingots go to the Fitter, not the Toolworks'); s.supplies.ingots = 0;
  ok(fx.keepOf(s, c, 'ore', sm) === 0, 'so the Smelter gets the last of the Ore'); s.supplies.ingots = 100; ok(!part(sm) && part(fi), 'until there are Ingots enough'); s.supplies.ingots = 0; s.supplies.fittings = cost.fittings; ok(!part(sm) && !part(fi), 'or Fittings enough'); }
// A workshop the cart is saving things from isn't out of them.
{ const s = sv.newSave(), ks = Object.keys(D.dungeons); s.clears = Object.fromEntries(ks.slice(0, ks.indexOf('frostfang') + 1).map(k => [k, 1])); s.upgrades = ['hoe', ...ks.map(k => D.dungeons[k].way).filter(w => w && w !== 'wayvault' && w !== 'waygate')];
  s.buildings = [{ uid: 1, id: 'handcart', x: 5, y: 20 }, { uid: 2, id: 'icehouse', x: 6, y: 20, dir: 1, in: {}, out: {}, prog: 0 }]; s.supplies = { rime: 400, fish: 800, coldstore: 45 };
  ok(a.stuckShops(s).join() === 'Icehouse (saving Rime for the Vault lift)' && !a.stuckShops(s, true).length, a.stuckShops(s).join()); s.supplies.fish = 0; ok(/out of Rime and Fish/.test(a.stuckShops(s, true).join()), 'with no Fish either, it needs you');
  s.supplies.fish = 800; fx.setKeep(s.buildings[0], 'rime', '500'); ok(a.stuckShops(s).join() === 'Icehouse (leaving you your Rime)', a.stuckShops(s).join()); s.supplies.rime = 0; ok(/out of Rime/.test(a.stuckShops(s, true).join()), 'none left is out'); }
