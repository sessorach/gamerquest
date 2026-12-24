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
// A hunt over two trips: 15 kills with one team, the last 2 with a new class.
s.xp = { adventurer: 0 }; s.totalXp = 0; s.claims = [{ name: 'Crows', reward: { xp: 1700 }, by: ['warrior', 'mage', 'rogue'], did: { 'warrior,mage': 15, rogue: 2 } }]; s.active = ['rogue']; g.cashIn(0);
ok(s.xp.warrior === 750 && s.xp.mage === 750 && s.xp.rogue === 200 && s.totalXp === 1700, `split by who did it: ${JSON.stringify(s.xp)}`);
{ g.G.run = null; s.claims = []; s.active = ['warrior']; s.bounties = [{ uid: 'h', name: 'Crows', kind: 'hunt', dungeon: 'warren', monster: 'goblin', count: 17, progress: 0, taken: true, reward: { xp: 1700, gold: 1 } }];
  g.startRun('warren'); g.G.run.hunt = { h: 15 }; g.G.run.cleared = true; g.endRun('escape'); const b = s.bounties.find(b => b.uid === 'h');
  ok(b.progress === 15 && b.did.warrior === 15, `the job remembers: ${JSON.stringify(b.did)}`); }
// Story quests: the XP is for whoever finished it, not whoever's on when you talk.
{ const xp = g.G.save && D.quests.mine?.reward.xp ? 'mine' : Object.keys(D.quests).find(id => D.quests[id].reward?.xp && !D.quests[id].reward.classes);
  s.xp = { adventurer: 0 }; s.totalXp = 0; s.quests[xp] = 'ready'; s.questBy = { [xp]: ['mage'] }; s.active = ['rogue']; g.handIn(xp);
  ok(s.xp.mage > 0 && !s.xp.rogue && !s.questBy[xp], `a quest pays who finished it: ${JSON.stringify(s.xp)}`);
  s.xp = { adventurer: 0 }; s.quests[xp] = 'ready'; s.questBy = { [xp]: [] }; g.handIn(xp); ok(!s.xp.rogue, 'finished with no classes on: Adventurer only');
  const t = Object.keys(D.quests).find(id => D.quests[id].reward?.xp && D.quests[id].reward.classes); s.unlocked = []; s.active = []; s.clears = { warren: 1 }; s.quests[t] = 'ready'; s.questBy = { [t]: [] }; g.handIn(t);
  ok(s.active.length === 1 && s.xp[s.active[0]] > 0, `your first class still gets the XP from the quest that teaches it: ${t} ${s.active} ${JSON.stringify(s.xp)}`); }
