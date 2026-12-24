// A full stash sells what's worth least at the end of a run. It leaves anything you'd miss.
const R = new URL('../../', import.meta.url).pathname, fs = await import('fs');
const { D, FILES } = await import(R + 'js/data.js');
for (const f of FILES) D[f] = JSON.parse(fs.readFileSync(R + 'data/' + f + '.json', 'utf8'));
(await import(R + 'js/scale.js')).stretchDungeons();
globalThis.localStorage ||= { getItem: () => null, setItem() {}, removeItem() {} };
const g = await import(R + 'js/game.js'), sv = await import(R + 'js/save.js'), gear = await import(R + 'js/gear.js'), { G } = g;
const ok = (n, c, x = '') => console.log(`${c ? 'ok' : 'FAIL'} ${n}${c ? '' : ' ' + x}`);
const s = sv.newSave(), max = D.tuning.stashMax, piece = (slot, ilvl) => { const it = gear.makeItem(ilvl, 'normal', 0, slot); it.rarity = 'normal'; return it; };
const shield = piece('offhand', 1), ring = piece('ring', 1), junk = piece('helmet', 1);
s.equip = { offhand: shield }; const off = gear.wear(s.equip, piece('offhand', 9), 'offhand'); ok('what comes off is remembered', off[0] === shield && shield.hadOn === 1);
s.gearSets = [{ name: 'Gold', equip: { ring: ring.uid } }];
s.stash = [shield, ring, junk]; while (s.stash.length < max + 1) s.stash.push(piece('chest', 40));
G.save = s; G.onEnd = () => {}; g.startRun('warren'); G.run.bag = []; g.endRun('escape');
ok('down to what there is room for', s.stash.length === max, `${s.stash.length} of ${max}`);
ok('the junk went', !s.stash.some(it => it.uid === junk.uid));
// A quest's weapon, and what you put down to hold it, stay out of Sell all.
{ const q = sv.newSave(), staff = gear.makeUnique('emberstaff', 20), maul = piece('weapon', 20); q.equip = { weapon: maul }; q.quests = {}; q.stash = [staff, piece('weapon', 1)];
  const id = Object.keys(D.quests).find(k => D.quests[k].goal.wielding === 'emberstaff'), held = () => gear.holdBack(q);
  ok('no quest, and the staff is like any other', !gear.forQuest(q, staff)); q.quests[id] = 'active'; ok('on the quest, it stays', gear.forQuest(q, staff) && held().includes(staff));
  q.stash = [q.stash[1], ...gear.wear(q.equip, staff, 'weapon')]; ok('with it in your hands, the maul you put down stays too', held().includes(maul)); q.quests[id] = 'done'; ok('and not once the quest is over', !gear.forQuest(q, staff)); }
ok('the shield you took off and the ring in your set stayed', [shield, ring].every(k => s.stash.some(it => it.uid === k.uid)));
