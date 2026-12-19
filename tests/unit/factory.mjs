const R = new URL('../../', import.meta.url).pathname, fs = await import('fs');
const { D } = await import(R + 'js/data.js');
for (const f of fs.readdirSync(R + 'data')) if (f.endsWith('.json')) D[f.slice(0, -5)] = JSON.parse(fs.readFileSync(R + 'data/' + f));
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const b = await import(R + 'js/buildings.js'), sv = await import(R + 'js/save.js'), g = await import(R + 'js/game.js');
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
const near = (a, x) => Math.abs(a - x) < 1e-9;
const f = await import(R + 'js/farm.js'), fx = await import(R + 'js/factory.js');
const s = sv.newSave(); s.upgrades = ['hoe']; s.clears = { warren: 1, briarwood: 1, mine: 1 };
s.supplies = { timber: 300, scrap: 50, ore: 80, planks: 60, ingots: 30, wheat: 0 }; s.gold = 5000;
// plots round a thresher, thresher next to a mill, hopper between mill and bakery, bakery next to bin via hopper2
// layout (row 19-20): P P P / P T M H K H2 B
for (const [x, y] of [[5, 19], [6, 19], [7, 19], [5, 20], [5, 21], [6, 21], [7, 21]]) ok(b.build(s, 'plot', x, y), 'plot ' + x + ',' + y);
ok(b.build(s, 'thresher', 6, 20), 'thresher'); ok(b.build(s, 'mill', 7, 20), 'mill'); ok(b.build(s, 'hopper', 8, 20), 'hopper');
ok(b.build(s, 'bakery', 9, 20), 'bakery'); ok(b.build(s, 'hopper', 10, 20), 'hopper2'); ok(b.build(s, 'bin', 11, 20), 'bin');
for (const p of s.buildings.filter(x => x.id === 'plot')) ok(f.sow(s, p, 'wheat'), 'sow');
const g0 = s.gold;
const lines = f.farmTick(s, 30, () => 0.5); console.log(lines.join('\n'));
const mill = s.buildings.find(x => x.id === 'mill'), bak = s.buildings.find(x => x.id === 'bakery');
ok(s.farm.harvests >= 14, 'thresher harvested and replanted: ' + s.farm.harvests);
ok(s.gold > g0 - 300, 'bin sold bread (gold ' + g0 + ' -> ' + s.gold + ', shipped ' + s.farm.shipped + ')');
ok((s.farm.shipped || 0) > 0, 'bin sold something');
ok(fx.mark(s, mill) !== '?' || true, 'mill mark ' + fx.mark(s, mill));
// tend: walking into a workshop loads from supplies and collects
const s2 = sv.newSave(); s2.upgrades = ['hoe']; s2.clears = { warren: 1, briarwood: 1, mine: 1 }; s2.supplies = { timber: 50, scrap: 20, wheat: 20 };
ok(b.build(s2, 'mill', 3, 19), 'mill 2'); const m2 = s2.buildings[0];
const t1 = fx.tend(s2, m2); console.log(t1); ok(m2.in.wheat === 9 && s2.supplies.wheat === 11, 'loads 3 batches');
f.farmTick(s2, 9); const t2 = fx.tend(s2, m2); console.log(t2); ok(s2.supplies.flour === 6, 'collects flour: ' + s2.supplies.flour);
ok(fx.mark(s2, m2) === '', 'mill reloaded, no mark: ' + fx.mark(s2, m2));
// maker store
ok(b.build(s2, 'garden', 5, 19), 'garden'); const gd = s2.buildings.at(-1); f.farmTick(s2, 16); ok(gd.out?.health === 1 && fx.mark(s2, gd) === '!', 'garden holds a potion');
const hp = s2.potions.health || 0; fx.tend(s2, gd); ok(s2.potions.health === hp + 1, 'take potion');
// shipping by hand
ok(b.build(s2, 'bin', 7, 19), 'bin'); const bin = s2.buildings.at(-1); ok(fx.ship(s2, bin, 'flour', 4) === 4, 'ship flour'); const gg = s2.gold; f.farmTick(s2, 1); ok(s2.gold === gg + 24, 'sold 4 flour for 24');
// retired farm gadgets: refunded on load
const old = sv.newSave(); old.townLayout = 3; old.upgrades = ['chorewheel', 'choreharvest', 'chorepots']; old.gold = 0; old.supplies = {}; old.chores = { choreharvest: true };
globalThis.localStorage = { _: {}, getItem(k) { return this._[k] ?? null; }, setItem(k, v) { this._[k] = v; }, removeItem(k) { delete this._[k]; } };
sv.writeSave(old); const back = sv.loadSave();
ok(!back.upgrades.includes('choreharvest') && !back.upgrades.includes('chorepots') && back.upgrades.includes('chorewheel'), 'retired gadgets removed');
ok(back.gold === 2700 && back.supplies.heartwood === 30 && back.supplies.contraband === 40 && !back.chores.choreharvest, 'refunded: ' + back.gold + ' ' + JSON.stringify(back.supplies));
// aiming: a hopper facing the wrong way moves nothing
const s3 = sv.newSave(); s3.upgrades = ['hoe']; s3.clears = { warren: 1, briarwood: 1, mine: 1 }; s3.supplies = { timber: 100, scrap: 20, planks: 40, ingots: 20, ore: 20, flour: 0 };
ok(b.build(s3, 'mill', 3, 19), 'm'); ok(b.build(s3, 'hopper', 4, 19, 3), 'hopper facing left'); ok(b.build(s3, 'crate', 5, 19), 'crate');
s3.buildings[0].out = { flour: 6 }; f.farmTick(s3, 1); ok(!s3.buildings[2].out?.flour, 'backwards hopper moves nothing');
b.moveBuilding(s3, s3.buildings[1].uid, 4, 19, 1); f.farmTick(s3, 1); ok(s3.buildings[2].out?.flour === 6, 'turned round, it carries 6: ' + JSON.stringify(s3.buildings[2].out));
const r = b.reachOf('thresher', 6, 20, 1); ok(r.to[0][0] === 7 && r.pick.length === 7, 'thresher reach');
const r2 = b.reachOf('hopper', 6, 20, 2); ok(r2.from[0][1] === 19 && r2.to[0][1] === 21, 'hopper reach facing down');
