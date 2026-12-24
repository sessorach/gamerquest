// Changing gear in the Delve, passing a landing and then falling puts you back in what you came down in, and nothing's lost on the way.
const R = new URL('../../', import.meta.url).pathname, fs = await import('fs');
const { D } = await import(R + 'js/data.js');
for (const f of fs.readdirSync(R + 'data')) if (f.endsWith('.json')) D[f.slice(0, -5)] = JSON.parse(fs.readFileSync(R + 'data/' + f));
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const ok = (c, m) => { console.log(c ? 'ok' : 'FAIL', m); if (!c) process.exitCode = 1; };
const { character } = await import(R + 'tools/walls.mjs'), g = await import(R + 'js/game.js'), gear = await import(R + 'js/gear.js'), { G } = g;
const { s } = character('grinder', 'spire', 75, 1); G.save = s; G.onEnd = () => {}; s.stash = [];
const mine = { ...s.equip }, uids = o => Object.values(o).filter(Boolean).map(i => i.uid).sort().join();
g.startRun('delve'); const r = G.run;
// Take everything off, put a find on, and go past the floor 10 landing.
r.bag.push(...Object.values(s.equip).filter(Boolean)); s.equip = {}; const find = gear.makeItem(5, 'normal', 0, 'boots'); s.equip.boots = find;
r.floor = 9; r.monsters = []; r.portal = { x: 0, y: 0 }; r.stairs = { ...r.p }; g.interact();
ok(s.stash.length === Object.values(mine).filter(Boolean).length, `the bucket took ${s.stash.length} pieces up`);
const late = gear.makeItem(5, 'normal', 0, 'helmet' in (D.gear.slots || {}) ? 'helmet' : 'chest'); s.equip.chest = late; g.endRun('death');
ok(uids(s.equip) === uids(mine), 'back in your own gear'); ok(s.stash.some(i => i.uid === find.uid), 'the boots from before the landing are in your stash');
const all = [...s.stash, ...Object.values(s.equip)].filter(Boolean); ok(new Set(all.map(i => i.uid)).size === all.length, 'nothing twice');
