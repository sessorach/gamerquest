const R = new URL('../../', import.meta.url).pathname, fs = await import('fs');
const { D } = await import(R + 'js/data.js');
for (const f of fs.readdirSync(R + 'data')) if (f.endsWith('.json')) D[f.slice(0, -5)] = JSON.parse(fs.readFileSync(R + 'data/' + f));
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const b = await import(R + 'js/buildings.js'), sv = await import(R + 'js/save.js'), g = await import(R + 'js/game.js');
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
const near = (a, x) => Math.abs(a - x) < 1e-9;
const f = await import(R + 'js/farm.js'), fx = await import(R + 'js/factory.js');
const tot = o => Object.values(o || {}).reduce((a, n) => a + n, 0);
// 1. Direct chain, no hoppers: plots -> thresher -> mill -> bakery -> storehouse
{
  const s = sv.newSave(); s.upgrades = ['hoe', 'tavern']; s.clears = { warren: 1, briarwood: 1, mine: 1 };
  s.supplies = { timber: 300, scrap: 50, ore: 80, planks: 60, ingots: 30, eggs: 40 }; s.gold = 5000;
  for (const [x, y] of [[5, 19], [6, 19], [7, 19], [5, 20], [5, 21], [6, 21], [7, 21]]) b.build(s, 'plot', x, y);
  ok(b.build(s, 'thresher', 6, 20) && b.build(s, 'mill', 7, 20) && b.build(s, 'bakery', 8, 20) && b.build(s, 'storehouse', 9, 20), 'built a direct chain');
  for (const p of s.buildings.filter(x => x.id === 'plot')) f.sow(s, p, 'wheat');
  const bread0 = s.supplies.bread || 0;
  const lines = f.farmTick(s, 30, () => 0.5); console.log('   ' + lines.join(' / '));
  ok((s.supplies.bread || 0) > bread0, 'bread reached your supplies through the storehouse: ' + s.supplies.bread);
  ok(lines.some(l => /storehouse sent/.test(l)), 'summary names the storehouse');
  // bakery faced away: nothing goes to the storehouse
  const s3 = JSON.parse(JSON.stringify(s)); s3.supplies.bread = 0; s3.buildings.find(x => x.id === 'bakery').dir = 2;
  f.farmTick(s3, 20, () => 0.5);
  ok(!(s3.supplies.bread > 0), 'bakery facing down sends nothing to the storehouse');
}
// 2. Three chains meet at the Pie Oven
{
  const s = sv.newSave(); s.upgrades = ['hoe', 'tavern']; s.clears = { warren: 1, briarwood: 1, mine: 1 };
  s.supplies = { timber: 300, scrap: 50, ore: 80, planks: 80, ingots: 30, tools: 10, flour: 0 }; s.gold = 5000;
  // oven at 8,20 facing right into a bin at 9,20; mill above (8,19) facing down; coop left (7,20) facing right; preserver below (8,21) facing up
  ok(b.build(s, 'oven', 8, 20, 1), 'oven'); ok(b.build(s, 'bin', 9, 20), 'bin');
  ok(b.build(s, 'mill', 8, 19, 2), 'mill facing the oven'); ok(b.build(s, 'coop', 7, 20, 1), 'coop facing the oven'); ok(b.build(s, 'preserver', 8, 21, 0), 'preserver facing the oven');
  const by = id => s.buildings.find(x => x.id === id);
  by('mill').in = { wheat: 9 }; by('preserver').in = { veg: 6, honey: 3 };
  const g0 = s.gold, lines = f.farmTick(s, 40, () => 0.5);
  console.log('   ' + lines.join(' / '));
  ok((s.farm.shipped || 0) > 0 && /Pie/.test(lines.join(' ')), 'oven baked pies from three chains and the bin sold them: shipped ' + s.farm.shipped);
}
// 3. Hopper pulls from a crate; taking down a building gives its contents back
{
  const s = sv.newSave(); s.upgrades = ['hoe']; s.clears = { warren: 1, briarwood: 1, mine: 1 };
  s.supplies = { timber: 300, scrap: 50, ore: 80, planks: 60, ingots: 30 }; s.gold = 5000;
  ok(b.build(s, 'crate', 5, 20) && b.build(s, 'hopper', 6, 20, 1) && b.build(s, 'mill', 7, 20, 1), 'crate, hopper, mill');
  s.buildings.find(x => x.id === 'crate').out = { wheat: 12 };
  f.farmTick(s, 3, () => 0.5);
  const mill = s.buildings.find(x => x.id === 'mill');
  ok(tot(mill.in) + tot(mill.out) > 0, 'hopper carried wheat from the crate to the mill: in ' + JSON.stringify(mill.in) + ' out ' + JSON.stringify(mill.out));
  const w0 = s.supplies.wheat || 0, f0 = s.supplies.flour || 0, inside = tot(mill.in) + tot(mill.out);
  const r = b.takeDown(s, mill.uid);
  ok(r && tot(r.inside) === inside && (s.supplies.wheat || 0) + (s.supplies.flour || 0) - w0 - f0 === inside, 'taking the mill down returned what was inside: ' + JSON.stringify(r.inside));
  ok(JSON.stringify(b.reachOf('mill', 7, 20, 1)) === '{"to":[[8,20]]}', 'a workshop reaches the tile it faces');
}
