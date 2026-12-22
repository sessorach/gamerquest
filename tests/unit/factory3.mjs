const R = new URL('../../', import.meta.url).pathname, fs = await import('fs');
const { D } = await import(R + 'js/data.js');
for (const f of fs.readdirSync(R + 'data')) if (f.endsWith('.json')) D[f.slice(0, -5)] = JSON.parse(fs.readFileSync(R + 'data/' + f));
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const b = await import(R + 'js/buildings.js'), sv = await import(R + 'js/save.js'), g = await import(R + 'js/game.js');
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
const near = (a, x) => Math.abs(a - x) < 1e-9;
const f = await import(R + 'js/farm.js'), fx = await import(R + 'js/factory.js');
const tot = o => Object.values(o || {}).reduce((a, n) => a + n, 0);
const mk = () => { const s = sv.newSave(); s.upgrades = ['hoe']; s.clears = { warren: 1, briarwood: 1, mine: 1 }; s.supplies = { timber: 300, scrap: 50, ore: 80, planks: 80, ingots: 40 }; s.gold = 5000; return s; };
// hold: a mill facing a crate keeps its flour
{ const s = mk(); b.build(s, 'mill', 5, 20, 1); b.build(s, 'crate', 6, 20);
  const mill = s.buildings.find(x => x.id === 'mill'); mill.in = { wheat: 9 }; mill.hold = true;
  f.farmTick(s, 12, () => 0.5);
  const crate = s.buildings.find(x => x.id === 'crate');
  ok(tot(mill.out) > 0 && !tot(crate.out), 'held mill keeps its flour: mill ' + JSON.stringify(mill.out) + ' crate ' + JSON.stringify(crate.out));
  mill.hold = false; f.farmTick(s, 1, () => 0.5);
  ok(tot(crate.out) > 0, 'released, it passes flour on: ' + JSON.stringify(crate.out)); }
// one hopper keeps a workshop that needs two things going, from one mixed crate
{ const s = mk(); s.clears = Object.fromEntries(Object.keys(D.dungeons).map(k => [k, 1])); s.supplies = { ...s.supplies, timber: 900, planks: 900, ingots: 900, stormglass: 900, bricks: 900, fittings: 900 }; s.gold = 1e6;
  ok(b.build(s, 'crate', 5, 20) && b.build(s, 'hopper', 6, 20, 1) && b.build(s, 'glassblower', 7, 20, 1) && b.build(s, 'crate', 8, 20), 'crate, hopper, glassblower, crate');
  s.buildings.find(x => x.x === 5).out = { stormglass: 24, herbs: 12 }; f.farmTick(s, 200, () => 0.5);
  const made = s.buildings.find(x => x.x === 8).out?.lenses || 0; ok(made === 24, 'every batch in the crate gets made, not just the first few: ' + made + ' Lenses'); }
// belts: crate -> hopper -> belt -> belt -> belt -> storehouse
{ const s = mk(); ok(b.build(s, 'crate', 5, 20) && b.build(s, 'hopper', 6, 20, 1) && b.build(s, 'belt', 7, 20, 1) && b.build(s, 'belt', 8, 20, 1) && b.build(s, 'belt', 9, 20, 1) && b.build(s, 'storehouse', 10, 20), 'belt line');
  s.buildings.find(x => x.id === 'crate').out = { wheat: 20 }; const w0 = s.supplies.wheat || 0;
  const lines = f.farmTick(s, 10, () => 0.5);
  ok((s.supplies.wheat || 0) - w0 >= 12, 'belts carried wheat to the storehouse: +' + ((s.supplies.wheat || 0) - w0) + ' / ' + lines.join(' ')); }
// long arm over a gap, with a filter
{ const s = mk(); ok(b.build(s, 'chest', 5, 20) && b.build(s, 'longarm', 7, 20, 1) && b.build(s, 'storehouse', 9, 20), 'chest, long arm, storehouse');
  const ch = s.buildings.find(x => x.id === 'chest'); ch.out = { wheat: 10, timber: 10 };
  s.buildings.find(x => x.id === 'longarm').only = 'timber';
  const t0 = s.supplies.timber, w0 = s.supplies.wheat || 0;
  f.farmTick(s, 8, () => 0.5);
  ok(s.supplies.timber - t0 === 10 && (s.supplies.wheat || 0) === w0, 'long arm reached over the gap and carried only Timber: timber +' + (s.supplies.timber - t0) + ', wheat +' + ((s.supplies.wheat || 0) - w0));
  ok(JSON.stringify(b.reachOf('longarm', 7, 20, 1)) === '{"from":[[5,20]],"to":[[9,20]]}', 'long arm reach shows two tiles each way'); }
// chute fork: crate -> hopper -> fork, two crates on its sides
{ const s = mk(); ok(b.build(s, 'crate', 5, 20) && b.build(s, 'hopper', 6, 20, 1) && b.build(s, 'splitter', 7, 20, 1) && b.build(s, 'crate', 7, 19) && b.build(s, 'crate', 7, 21), 'fork built');
  s.buildings.find(x => x.id === 'crate' && x.x === 5).out = { wheat: 12 };
  f.farmTick(s, 6, () => 0.5);
  const up = tot(s.buildings.find(x => x.x === 7 && x.y === 19).out), dn = tot(s.buildings.find(x => x.x === 7 && x.y === 21).out);
  ok(up > 0 && dn > 0 && Math.abs(up - dn) <= 1, `fork splits evenly: ${up} / ${dn}`);
  s.buildings.find(x => x.x === 7 && x.y === 19).out = { wheat: 40 }; s.buildings.find(x => x.id === 'crate' && x.x === 5).out = { wheat: 6 };
  const d0 = tot(s.buildings.find(x => x.x === 7 && x.y === 21).out); f.farmTick(s, 4, () => 0.5);
  ok(tot(s.buildings.find(x => x.x === 7 && x.y === 21).out) - d0 >= 5, 'full side: everything goes the other way'); }
