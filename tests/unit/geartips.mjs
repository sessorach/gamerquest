// The "better gear" tip only names pieces that leave you better off, and a clear keeps count of what it brought home.
const R = new URL('../../', import.meta.url).pathname, fs = await import('fs');
const { D } = await import(R + 'js/data.js');
for (const f of fs.readdirSync(R + 'data')) if (f.endsWith('.json')) D[f.slice(0, -5)] = JSON.parse(fs.readFileSync(R + 'data/' + f));
(await import(R + 'js/scale.js')).stretchDungeons();
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const sv = await import(R + 'js/save.js'), g = await import(R + 'js/game.js'), gear = await import(R + 'js/gear.js');
const ok = (c, m) => { console.log(c ? 'ok' : 'FAIL', m); if (!c) process.exitCode = 1; };
const s = sv.newSave(); s.unlocked = ['warrior']; s.active = ['warrior']; s.xp.warrior = g.classXpFor('warrior', 40); s.totalXp = g.xpFor(40); g.G.save = s;
const make = (slot, ilvl, want) => { for (let i = 0; i < 20000; i++) { const it = gear.makeItem(ilvl, 'rare', 0, slot); if (it.rarity === 'rare' && want(g.computeStats({ ...s, equip: { [slot]: it } }))) return it; } };
const bare = g.computeStats(s), slot = 'feet' in D.gear.slots || D.gear.slots.includes('feet') ? 'feet' : 'boots';
const say = x => gear.itemLines(x).join(', '); const tough = make(slot, 44, c => c.maxHp > bare.maxHp + 6), thin = make(slot, 53, c => c.maxHp <= bare.maxHp && c.armor <= bare.armor && c.spellAll === bare.spellAll && c.crit + c.dodge < bare.crit + bare.dodge + 0.06);
s.equip[slot] = tough; s.stash = [thin]; const now = g.computeStats(s), tougher = make(slot, 100, c => c.maxHp > now.maxHp && c.armor >= now.armor + 1);
ok(tough && thin && tougher, `made three pairs of boots: ${[tough, thin, tougher].map(x => x && `${x.name} (${say(x)})`).join('; ')}`);
ok(gear.stashUpgrades(s).length === 1, 'by level alone the thin pair looks better');
ok(gear.stashUpgrades(s, 6, g.gainsFrom(s)).length === 0, `but it would cost Health, so the tip leaves it out (${say(tough)} against ${say(thin)})`);
s.stash = [thin, tougher]; ok(gear.stashUpgrades(s, 6, g.gainsFrom(s))[0] === tougher, 'and names the pair that helps');
// Hauls: an average that leans on the last few clears.
for (const n of [10, 20]) { g.startRun('warren'); g.G.run.supply = n; g.endRun('victory'); }
ok(s.hauls.warren === 13, `two clears, 10 then 20 Scrap: ${s.hauls.warren}`); g.startRun('warren'); g.G.run.supply = 90; g.endRun('death'); ok(s.hauls.warren === 13, "a fall doesn't count");
// A ring is judged against the weaker of the two you've got on.
s.equip = {}; const ring = (n, ilvl, hp) => { let it; do it = gear.makeItem(ilvl, 'rare', 0, 'ring'); while (it.rarity !== 'rare' || (g.computeStats({ ...s, equip: { ring: it } }).maxHp - bare.maxHp > 0) !== hp); return Object.assign(it, { name: n, ilvl }); };
s.equip.ring = ring('Good', 72, true); s.equip.ring2 = ring('Weak', 30, false); s.stash = [ring('Fair', 60, true)];
ok(gear.stashUpgrades(s, 6, g.gainsFrom(s))[0]?.name === 'Fair', 'a ring better than your weaker one is worth a mention');
ok(gear.slotFor(s.equip, s.stash[0]) === 'ring2' && gear.slotFor({ ring: s.equip.ring2, ring2: s.equip.ring }, s.stash[0]) === 'ring' && gear.slotFor({ ring: s.equip.ring }, s.stash[0]) === 'ring2', 'equipping a ring goes on a bare finger, or over the weaker one');
s.equip.ring2 = ring('Fine', 72, true); ok(!gear.stashUpgrades(s, 6, g.gainsFrom(s)).length, "but not one that's worse than both");
