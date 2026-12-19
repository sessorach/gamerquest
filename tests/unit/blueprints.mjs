const R = new URL('../../', import.meta.url).pathname, fs = await import('fs');
const { D } = await import(R + 'js/data.js');
for (const f of fs.readdirSync(R + 'data')) if (f.endsWith('.json')) D[f.slice(0, -5)] = JSON.parse(fs.readFileSync(R + 'data/' + f));
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const b = await import(R + 'js/buildings.js'), sv = await import(R + 'js/save.js'), bp = await import(R + 'js/blueprints.js'), f = await import(R + 'js/farm.js');
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('ok', m); };
const mk = () => { const s = sv.newSave(); s.upgrades = ['hoe', 'drafting']; s.clears = { warren: 1, briarwood: 1, mine: 1 }; s.supplies = { timber: 300, scrap: 50, ore: 80, planks: 80, ingots: 40, wheat: 30 }; s.gold = 5000; return s; };
const s = mk();
ok(b.build(s, 'mill', 5, 20, 1) && b.build(s, 'crate', 6, 20) && b.build(s, 'plot', 5, 22), 'built a small layout');
ok(bp.saveBlueprint(s, 0, 'Flour'), 'saved');
const g0 = s.gold, sup0 = JSON.stringify(s.supplies);
s.buildings.find(x => x.id === 'mill').in = { wheat: 3 };
for (const x of [...s.buildings]) b.takeDown(s, x.uid);
ok(!s.buildings.length && s.supplies.wheat === 33, 'cleared, contents back');
b.build(s, 'crate', 9, 21);
let p = bp.planBlueprint(s, 0);
ok(p.ok && p.down === 1 && p.up === 3, 'plan: 1 down, 3 up ' + JSON.stringify({ d: p.down, u: p.up, pr: p.problems, sh: p.short }));
p = bp.useBlueprint(s, 0);
ok(p.ok && s.buildings.length === 3 && s.buildings.some(x => x.id === 'mill' && x.x === 5 && x.y === 20 && x.dir === 1), 'rebuilt as saved');
ok(bp.planBlueprint(s, 0).ok && bp.planBlueprint(s, 0).up === 0 && bp.planBlueprint(s, 0).kept === 3, 'already matches');
// short of supplies: nothing changes
const t = mk(); t.supplies = {}; t.gold = 0; t.blueprints = structuredClone(s.blueprints);
const before = JSON.stringify(t.buildings);
p = bp.useBlueprint(t, 0);
ok(!p.ok && Object.keys(p.short).length && JSON.stringify(t.buildings) === before, 'short: nothing changes, says what you lack: ' + bp.shortText(p.short));
// blocked tile
const u = mk(); u.blueprints = structuredClone(s.blueprints); u.upgrades = ['drafting'];
p = bp.planBlueprint(u, 0); ok(!p.ok && p.problems.length, 'cannot build plots without the hoe: ' + p.problems[0]);
// production
const v = mk(); b.build(v, 'mill', 5, 20, 1); b.build(v, 'crate', 6, 20); v.buildings[0].in = { wheat: 30 };
f.farmTick(v, 10, () => 0.5);
const pr = bp.production(v);
ok(pr.floors === 10 && pr.rows.find(r => r.k === 'flour')?.made > 0 && pr.rows.find(r => r.k === 'wheat')?.used > 0, 'production counts flour made, wheat used ' + JSON.stringify(pr.rows));
v.buildings[0].in = {}; ok(bp.stuck(v).some(x => /waiting for Wheat/.test(x.why)), 'stuck: mill waiting for wheat');
console.log(bad ? bad + ' FAIL' : 'all ok');
