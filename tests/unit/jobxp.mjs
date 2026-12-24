// A finished job pays the classes that did it, not whoever's slotted when you hand it in.
const R = new URL('../../', import.meta.url).pathname, fs = await import('fs');
const { D } = await import(R + 'js/data.js');
for (const f of fs.readdirSync(R + 'data')) if (f.endsWith('.json')) D[f.slice(0, -5)] = JSON.parse(fs.readFileSync(R + 'data/' + f));
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const sv = await import(R + 'js/save.js'), g = await import(R + 'js/game.js');
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
const s = sv.newSave(); g.G.save = s; s.unlocked = ['warrior', 'mage', 'rogue']; s.active = ['warrior', 'mage']; g.G.stats = g.computeStats(s);
const job = (by, xp = 1000) => ({ name: 'Job', reward: { xp, gold: 10 }, ...(by && { by }) });
s.claims = [job(['warrior', 'mage'])]; s.active = ['rogue']; g.cashIn(0);
ok(s.xp.warrior === 500 && s.xp.mage === 500 && !s.xp.rogue && s.totalXp === 1000, `one job: ${JSON.stringify(s.xp)}`);
s.claims = [job(['warrior', 'mage']), job(['rogue']), job(['warrior', 'mage']), job()]; const z = g.cashAll();
ok(s.xp.warrior === 1500 && s.xp.mage === 1500 && s.xp.rogue === 2000 && s.totalXp === 5000 && s.gold >= 50, `all of them: ${JSON.stringify(s.xp)}`);
ok(new Set(z.ups.map(u => u.replace(/\d+!$/, ''))).size === z.ups.length, 'each level up is said once');
s.claims = [job([])]; g.cashAll(); ok(s.xp.rogue === 2000 && s.totalXp === 6000, 'done with no classes on: Adventurer only');
s.active = ['mage']; g.startRun('warren'); ok(Array.isArray(g.G.run.claims), 'a run starts with none');
