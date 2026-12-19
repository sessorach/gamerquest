const R = new URL('../../', import.meta.url).pathname, fs = await import('fs');
const { D } = await import(R + 'js/data.js');
for (const f of fs.readdirSync(R + 'data')) if (f.endsWith('.json')) D[f.slice(0, -5)] = JSON.parse(fs.readFileSync(R + 'data/' + f));
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const b = await import(R + 'js/buildings.js'), sv = await import(R + 'js/save.js'), g = await import(R + 'js/game.js');
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
const near = (a, x) => Math.abs(a - x) < 1e-9;
const s = sv.newSave(); s.gold = 1000; s.supplies = { scrap: 200 }; s.clears = { warren: 1 };
b.build(s, 'dummy', 3, 21); b.build(s, 'dummy', 6, 21); b.build(s, 'dummy', 9, 21); // 5, 6, 7
const first = s.buildings[0], before = s.supplies.scrap;
ok(JSON.stringify(b.refundOf(s, first.uid)) === '{"scrap":7}', 'refund shown for the first is the dearest price (7): ' + JSON.stringify(b.refundOf(s, first.uid)));
b.takeDown(s, first.uid); ok(s.supplies.scrap === before + 7, 'got 7 back: ' + (s.supplies.scrap - before));
ok(JSON.stringify(b.costFor(s, 'dummy')) === '{"scrap":7}', 'building it again costs 7: ' + JSON.stringify(b.costFor(s, 'dummy')));
const left = s.buildings.map(x => x.paid.scrap).sort((a, c) => a - c).join(','); ok(left === '5,6', 'the two left hold 5 and 6: ' + left);
for (const x of [...s.buildings]) b.takeDown(s, x.uid); ok(s.supplies.scrap === 200, 'taking all down gets everything back: ' + s.supplies.scrap);
const g2 = sv.newSave(); g2.supplies = { timber: 50 }; b.build(g2, 'garden', 3, 21); b.takeDown(g2, g2.buildings[0].uid); ok(g2.supplies.timber === 50, 'garden refund');
