const R = new URL('../../', import.meta.url).pathname, fs = await import('fs');
const { D } = await import(R + 'js/data.js');
for (const f of fs.readdirSync(R + 'data')) if (f.endsWith('.json')) D[f.slice(0, -5)] = JSON.parse(fs.readFileSync(R + 'data/' + f));
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const sv = await import(R + 'js/save.js'), g = await import(R + 'js/game.js'), f = await import(R + 'js/farm.js'), ck = await import(R + 'js/cooking.js'), mu = await import(R + 'js/museum.js'), gear = await import(R + 'js/gear.js');
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
for (const id of Object.keys(D.gear.uniques)) { const it = gear.makeUnique(id, 40); const ls = gear.itemLines(it); ok(ls.every(l => !/undefined|NaN/.test(l)) && !ls.some(l => /^\w+ [\d.]+$/.test(l)), `${it.name} (${it.slot}): ${ls.join(' · ')}`); }
const s = sv.newSave(); ok(mu.progress(s, 'relics').of === 59, 'relics wing: ' + mu.progress(s, 'relics').of);
let seen = new Set(); for (let i = 0; i < 4000; i++) { const it = gear.makeItem(30, 'unique'); if (it.unique) seen.add(it.unique); }
ok(![...seen].some(u => D.gear.uniques[u].noRandom || D.gear.uniques[u].noDrop) && seen.size === Object.values(D.gear.uniques).filter(u => !u.noDrop && !u.noRandom && (u.minIlvl || 0) <= 30).length && ![...seen].some(u => (D.gear.uniques[u].minIlvl || 0) > 30), 'random uniques at ilvl 30 respect minIlvl: ' + seen.size + ' '  + [...seen].join(' '));
for (const [id, m] of Object.entries(D.monsters)) if (m.boss) ok(m.unique && D.gear.uniques[m.unique.id], `${id} drops ${m.unique?.id}`);
// The smith's slot gamble never gives another slot's unique.
let wrong = 0; for (let i = 0; i < 3000; i++) for (const sl of D.gear.slots) { const it = gear.makeItem(30, 'unique', 0, sl); if (it.slot !== sl) wrong++; }
ok(!wrong, 'slot-limited rolls stay in their slot: ' + wrong + ' wrong');

{ let deep = new Set(); for (let i = 0; i < 8000; i++) { const it = gear.makeItem(100, 'unique'); if (it.unique) deep.add(it.unique); }
  ok(deep.has('hollowheart') && deep.has('miserlocket') && deep.size === Object.values(D.gear.uniques).filter(u => !u.noDrop && !u.noRandom).length, 'at ilvl 100 every random unique can drop: ' + deep.size); }
for (const [id, u] of Object.entries(D.gear.uniques)) { const it = gear.makeUnique(id, 60); ok(gear.itemLines(it).every(l => !/^[a-zA-Z]+ [0-9.]+$/.test(l)), 'every line has text: ' + id); }
