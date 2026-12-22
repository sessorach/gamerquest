// The Handcart loads the workshops touching it from your supplies, and never takes you below the level you set.
const R = new URL('../../', import.meta.url).pathname, fs = await import('fs');
const { D } = await import(R + 'js/data.js');
for (const f of fs.readdirSync(R + 'data')) if (f.endsWith('.json')) D[f.slice(0, -5)] = JSON.parse(fs.readFileSync(R + 'data/' + f));
(await import(R + 'js/scale.js')).stretchDungeons();
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const b = await import(R + 'js/buildings.js'), sv = await import(R + 'js/save.js'), f = await import(R + 'js/farm.js'), fx = await import(R + 'js/factory.js'), bp = await import(R + 'js/blueprints.js');
const ok = (c, m) => { console.log(c ? 'ok' : 'FAIL', m); if (!c) process.exitCode = 1; };
const upTo = id => { const ks = Object.keys(D.dungeons); return Object.fromEntries(ks.slice(0, ks.indexOf(id) + 1).map(k => [k, 1])); };
const mk = (last, sup, ups = []) => { const s = sv.newSave(); s.upgrades = ['hoe', ...ups]; s.clears = upTo(last); s.gold = 1e6; s.supplies = Object.fromEntries(Object.keys(D.buildings.supplies).map(k => [k, 5000]));
  return { s, go: () => { s.supplies = { ...sup }; } }; };
const one = (s, id) => s.buildings.find(x => x.id === id);
// A clear 5 by 5 and a column to the right, all buildable: the cart goes in the middle, at [cx, cy].
const T = mk('gate', {}).s, open = (x, y) => !b.whyNot(T, x, y, null, 'sawmill');
let cx, cy; for (let y = 1; y < D.town.map.length - 1 && !cx; y++) for (let x = 1; x < 60 && !cx; x++) if ([-2, -1, 0, 1, 2].every(j => [-2, -1, 0, 1, 2, 3].every(i => open(x + i, y + j)))) { cx = x; cy = y; }
ok(!!cx, `room to test at ${cx}, ${cy}`);
// When it opens.
{ const { s } = mk('grove', {}); ok(!b.available(s).some(([k]) => k === 'handcart'), 'not before the Underways'); s.clears.underways = 1; ok(b.available(s).some(([k]) => k === 'handcart'), 'after them'); }
// Down to the level you set, corners included, and not a thing more.
{ const { s, go } = mk('underways', { timber: 100, ore: 100 }); ok(b.build(s, 'handcart', cx, cy) && b.build(s, 'sawmill', cx + 1, cy + 1) && b.build(s, 'smelter', cx - 1, cy) && b.build(s, 'sawmill', cx + 3, cy), 'a cart, two workshops touching it and one that is not'); go();
  const c = one(s, 'handcart'), far = s.buildings.find(x => x.x === cx + 3); fx.setKeep(c, 'timber', '80'); fx.setKeep(c, 'ore', 'none');
  const lines = f.farmTick(s, 60, () => 0.5);
  ok(s.supplies.timber === 80, `stops at 80 Timber: ${s.supplies.timber}`); ok(s.supplies.ore === 100, `and doesn't touch Ore: ${s.supplies.ore}`); ok(!Object.keys(far.in || {}).length, 'nor load the one out of reach');
  ok(/Your handcart loaded \d+ Timber into the workshops\./.test(lines.join(' ')), 'and says so when you get home: ' + lines.find(l => /handcart/.test(l)));
  fx.setKeep(c, 'timber', '0'); s.supplies.timber = 9; for (const o of s.buildings) { o.in = {}; o.out = {}; } f.farmTick(s, 60, () => 0.5); ok(s.supplies.timber === 0, 'or uses it all'); }
// Auto: what the next road costs, 50 of anything else from a dungeon, and none of what the farm makes. Once the road's built, that lets go.
{ const { s, go } = mk('bastion', { steel: 340, ingots: 200 }, ['waybastion']); ok(b.build(s, 'handcart', cx, cy) && b.build(s, 'fitter', cx + 1, cy, 1) && b.build(s, 'storehouse', cx + 2, cy), 'cart, Fitter, Storehouse'); go();
  const c = one(s, 'handcart'); ok(fx.keepOf(s, c, 'steel') === 300 && fx.keepOf(s, c, 'ingots') === 0, `keeps ${fx.keepOf(s, c, 'steel')} Steel for the ${fx.nextRoad(s).name}, ${fx.keepOf(s, c, 'ingots')} Ingots`);
  f.farmTick(s, 200, () => 0.5); ok(s.supplies.steel === 300 && s.supplies.fittings === 40, `40 Steel to spare makes 40 Fittings, and they come home: ${s.supplies.steel} Steel, ${s.supplies.fittings} Fittings`);
  s.upgrades.push('wayfen'); ok(fx.keepOf(s, c, 'steel') === 50, 'the road built, it drops to 50'); }
// Two ingredients, one of them short: it doesn't fill up on one and stop the other getting in.
{ const { s, go } = mk('spire', { stormglass: 600, herbs: 0 }, ['waybastion', 'wayfen', 'wayspire']); b.build(s, 'handcart', cx, cy); b.build(s, 'glassblower', cx + 1, cy, 1); b.build(s, 'storehouse', cx + 2, cy); go();
  const c = one(s, 'handcart'); fx.setKeep(c, 'herbs', 0); f.farmTick(s, 20, () => 0.5); s.supplies.herbs = 30; f.farmTick(s, 200, () => 0.5); ok(s.supplies.lenses === 60, `30 Herbs later: ${s.supplies.lenses} Lenses`); }
// Its levels live in a blueprint, and it never blocks the way.
{ const { s } = mk('underways', {}, ['drafting']); b.build(s, 'handcart', cx, cy); b.build(s, 'sawmill', cx + 1, cy); fx.setKeep(one(s, 'handcart'), 'timber', '200'); bp.saveBlueprint(s, 0, 'A'); fx.setKeep(one(s, 'handcart'), 'timber', 'auto'); ok(one(s, 'handcart').keep.timber == null, 'back to auto');
  const pl = bp.planBlueprint(s, 0); ok(pl.ok && one(pl.save, 'handcart').keep.timber === 200, 'a blueprint remembers the levels'); }
{ const { s } = mk('underways', {}); const why = []; ok(b.build(s, 'handcart', cx, cy) && [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]].every(([x, y]) => b.build(s, 'sawmill', cx + x, cy + y) || !why.push(b.whyNot(s, cx + x, cy + y, null, 'sawmill') || JSON.stringify(b.costFor(s, 'sawmill')))), 'eight workshops fit right round it ' + why); }
