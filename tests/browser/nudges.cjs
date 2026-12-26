// Next: points at Tobin when you can pay for something, a full ability bar says so, and a / an.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 900 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForSelector('#title [data-new]');
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]').click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForFunction(() => window.GQ?.G.save);
  const bar = async patch => p.evaluate(async x => { const s = GQ.G.save; Object.assign(s, x); (await import('./js/save.js')).writeSave(s); GQ.showTown(); return document.getElementById('bar').innerText; }, patch);
  const base = { clears: { warren: 4, briarwood: 1 }, quests: { warren: 'done', workshop: 'done', jobboard: 'done', captain: 'done', pilgrim: 'done' }, unlocked: ['warrior', 'mage'], active: ['warrior', 'mage'], totalXp: 9000, xp: { adventurer: 9000, warrior: 4000, mage: 100 } };
  let t = await bar({ ...base, upgrades: ['workshop', 'board'], gold: 100, supplies: { timber: 20 } });
  ok(/Next: clear Greyvein Mine/.test(t), 'short of gold: just the dungeon');
  t = await bar({ gold: 590 }); ok(/Next: get Auto with a Trail map.*Then clear Greyvein Mine/.test(t), t.slice(0, 130));
  ok(await p.evaluate(() => document.getElementById('log').innerText && document.getElementById('log').getBoundingClientRect().bottom <= document.getElementById('bar').getBoundingClientRect().top), 'the message above the bar is not covered by it');
  await p.waitForTimeout(2500);
  await p.screenshot({ path: process.env.S + '/next.png' });
  t = await bar({ upgrades: ['workshop', 'board', 'auto'] }); ok(/Next: save up for the forge.*600 gold \(you have 590\)\./.test(t) && !/Practice dummy/.test(t), 'then the forge, even before you can pay: ' + t.slice(0, 130));
  t = await bar({ gold: 600 }); ok(/Next: have Tobin light the forge/.test(t), 'and it says so when you can');
  t = await bar({ gold: 590, upgrades: ['workshop', 'board', 'auto', 'forge'] }); ok(/Next: get a Practice dummy/.test(t), 'then the rest of the list');
  t = await bar({ gold: 100, supplies: { timber: 4, scrap: 3 }, upgrades: ['workshop', 'board', 'auto', 'forge', 'autoab', 'shelves', 'potrules', 'idle'], buildings: [{ uid: 1, id: 'sawmill', x: 5, y: 20, dir: 1, in: {}, out: {}, prog: 0 }] }); await bar({ buildings: [] }); ok(/Next: get Farm tools from Tobin's workshop.*\(Around town tab\)/.test(t), 'and a hoe once you can Idle: ' + t.slice(0, 150));
  t = await bar({ upgrades: ['board'] }); ok(!/Tobin/.test(t), 'nothing before his workshop is up');
  await p.evaluate(async () => { const { computeStats } = await import('./js/game.js'); GQ.G.save.bar = ['throw', 'bandage', 'breath', 'payback', 'warcry']; GQ.G.stats = computeStats(GQ.G.save); });
  await p.evaluate(async () => { const { D } = await import('./js/data.js'); GQ.openPlace(D.town.places.find(x => x.id === 'hall')); });
  await p.evaluate(() => [...document.querySelectorAll('#modal button')].find(x => /^Ability bar/.test(x.innerText))?.click()); await p.waitForTimeout(150);
  const h0 = await p.evaluate(() => document.querySelector('[data-bar-add="missile"]').getBoundingClientRect().top);
  await p.evaluate(() => document.querySelector('[data-bar-add="missile"]').click()); await p.waitForTimeout(150);
  const n = await p.evaluate(() => document.querySelector('#modal .warnline')?.innerText || '');
  ok(/bar's full.*Magic Missile/.test(n), n || 'no message'); await p.screenshot({ path: process.env.S + '/fullbar.png' });
  ok(await p.evaluate(h => document.querySelector('[data-bar-add="missile"]').getBoundingClientRect().top === h, h0), 'and nothing moves');
  await p.evaluate(() => document.querySelector('[data-bar-remove="throw"]').click()); await p.waitForTimeout(150);
  await p.evaluate(() => document.querySelector('[data-bar-add="missile"]').click()); await p.waitForTimeout(150);
  ok(await p.evaluate(() => GQ.G.save.bar.includes('missile') && !document.querySelector('#modal .warnline')), 'with a slot free it goes on');
  t = await p.evaluate(() => { const s = GQ.G.save; s.clears.mine = 1; GQ.showTown(); const none = document.getElementById('bar').innerText; s.unlocked.push('priest'); GQ.showTown(); const some = document.getElementById('bar').innerText; s.unlocked.pop(); delete s.clears.mine; return [none, some]; });
  ok(!/empty class slot/.test(t[0]) && /Next: you have an empty class slot\. Put the Priest in it at the training hall\./.test(t[1]), 'an empty class slot, once there is a class for it');
  // Better gear at home: pointed out in the hint line and on the way out, and gone once it's equipped.
  await p.evaluate(async () => { const { makeItem } = await import('./js/gear.js'), s = GQ.G.save, mk = (l, r, slot, name) => Object.assign(makeItem(l, r, 0, slot), { name, ilvl: l, rarity: r });
    s.equip.chest = mk(3, 'magic', 'chest', 'Old Jerkin'); s.equip.boots = { ...mk(12, 'magic', 'boots', 'Good Boots'), stats: { maxHp: 40 } }; s.equip.helmet = null;
    // Rolled until it's a real gain: a rare one can still roll nothing you'd want, and the tip leaves those out.
    const { gainsFrom } = await import('./js/game.js'); let shirt; do shirt = mk(16, 'rare', 'chest', 'Iron Chain Shirt'); while (!gainsFrom(s)(shirt));
    s.stash = [shirt, { ...s.equip.boots, uid: 'near', name: 'Near Enough Boots', ilvl: 14 }, mk(20, 'normal', 'boots', 'Plain Boots'), mk(2, 'normal', 'helmet', 'Cap')]; });
  t = await p.evaluate(() => { GQ.showTown(); return document.getElementById('bar').innerText; }); ok(/Next: equip the better gear in your cottage \(2 pieces, at the gear stand\)\. Then /.test(t), t.slice(0, 160));
  await p.evaluate(async () => { const { D } = await import('./js/data.js'); GQ.openPlace(D.town.places.find(x => x.id === 'dungeons')); }); await p.waitForTimeout(200);
  t = await p.evaluate(() => document.getElementById('modal').innerText); ok(/better gear in your cottage/.test(t) && /Iron Chain Shirt/.test(t) && /Cap/.test(t) && !/Boots/.test(t), 'named on the dungeon list, without the sidegrades');
  await p.screenshot({ path: process.env.S + '/gearnote.png' });
  await p.evaluate(async () => { const { D } = await import("./js/data.js"), t = D.town.places.find(x => x.id === "home"); GQ.openPlace({ ...t, only: "gear" }); }); await p.waitForTimeout(200);
  ok(await p.evaluate(() => { const c = [...document.querySelectorAll("#modal .sitem")]; return c.length === 4 && c.map(x => !!x.querySelector(".better")).join() === "true,true,false,false"; }), "marked and first on the gear stand"); await p.screenshot({ path: process.env.S + "/stand.png" });
  t = await p.evaluate(async () => { const { wear } = await import('./js/gear.js'), s = GQ.G.save; for (const n of ['Iron Chain Shirt', 'Cap']) { const it = s.stash.find(x => x.name === n); s.stash.splice(s.stash.indexOf(it), 1); s.stash.push(...wear(s.equip, it, it.slot)); } GQ.showTown(); return document.getElementById('bar').innerText; });
  ok(!/better gear/.test(t), 'and gone once equipped');
  t = await p.evaluate(() => { const s = GQ.G.save; delete s.quests.pilgrim; GQ.showTown(); const a = document.getElementById('bar').innerText; s.quests.pilgrim = 'done'; return a; }); ok(/Next: the Pilgrim has a job for you in town\./.test(t), 'someone in town with a job');
  // Something to build, then a tower for an open ridge map.
  t = await p.evaluate(() => { const s = GQ.G.save, u = s.upgrades; s.upgrades = [...new Set([...u, 'workshop', 'board', 'auto', 'autoab', 'potrules', 'forge', 'idle', 'shelves'])]; s.stash = []; s.gold = 5000;
    s.supplies = { scrap: 50, timber: 50, ore: 50 }; s.buildings = []; const say = () => { GQ.showTown(); return document.getElementById('bar').innerText; }; const build = say();
    s.ridge = { towers: [], best: {}, clean: {}, bought: { lane: true } }; s.buildings = [{ id: 'garden', x: 1, y: 1 }]; const tower = say(); s.buildings = []; s.supplies = {}; const none = say(); return [build, tower, none]; });
  ok(/you can afford a Herb Garden for your fields.*Press Build/.test(t[0]), 'a first building, once you can afford one: ' + t[0].slice(0, 130)); ok(/Old Ridge is open and you can afford a tower/.test(t[1]), 'a first tower'); ok(!/afford/.test(t[2]), 'and neither when you can\'t');
  // The Signal bell once the Grove's cleared, a full stash, and the newest act at the Showground.
  t = await p.evaluate(async () => { const { D } = await import('./js/data.js'), { makeItem } = await import('./js/gear.js'), s = GQ.G.save, was = JSON.stringify(s), say = () => { GQ.showTown(); return document.getElementById('bar').innerText; }, out = [];
    s.supplies = { heartwood: 3, planks: 10 }; s.gold = 5000; out.push(say()); s.clears.mine = s.clears.grove = 1; out.push(say()); s.supplies.heartwood = 30; out.push(say());
    s.upgrades.push('repeat'); s.supplies = {}; s.gold = 0; out.push(say()); s.arena = { tries: { heartrot: 1 }, wins: {} }; out.push(say());
    const it = makeItem(3, 'magic', 0, 'ring'); s.stash = Array.from({ length: D.tuning.stashMax }, (_, i) => ({ ...it, uid: 'x' + i })); out.push(say());
    GQ.G.save = JSON.parse(was); GQ.showTown(); return out; });
  ok(!/Signal bell/.test(t[0]), 'no bell before Heartwood is in reach'); ok(/save up for Tobin's Signal bell.*It takes 27 more Heartwood\./.test(t[1]), 'then what the bell takes: ' + t[1].slice(0, 170)); ok(/get a Signal bell from Tobin's workshop/.test(t[2]), 'and when you can pay for it');
  ok(!/Signal bell/.test(t[3]) && /a new act at the Showground, off the west road: The Heart of the Grove\./.test(t[3]), 'a new act: ' + t[3].slice(0, 170)); ok(!/new act/.test(t[4]), 'gone once you\'ve tried it'); ok(/your stash is full \(500 pieces\)/.test(t[5]), 'a full stash: ' + t[5].slice(0, 170));
  // A job for a dungeon that's still shut says what opens it.
  t = await p.evaluate(async () => { const { D } = await import('./js/data.js'), s = GQ.G.save, was = JSON.stringify(s), say = () => { GQ.openPlace(D.town.places.find(x => x.id === 'board')); return document.getElementById('modal').innerText; }, out = [];
    s.quests.cinder = 'active'; delete s.clears.underways; out.push(say()); s.clears.underways = 1; out.push(say()); document.getElementById('modal').hidden = true; GQ.G.save = JSON.parse(was); GQ.showTown(); return out; });
  ok(/You can't get into Cinderdeep yet\. Clear the Underways first\./.test(t[0]) && !/You can't get into/.test(t[1]), 'a job says what opens its dungeon');
  // A two-hander and an offhand: the panel says what came off.
  await p.evaluate(async () => { const { makeItem } = await import('./js/gear.js'), { D } = await import('./js/data.js'), s = GQ.G.save, two = Object.keys(D.gear.bases).find(k => D.gear.bases[k].twoHanded); let off; do off = makeItem(5, 'magic', 0, 'offhand'); while (off.slot !== 'offhand');
    s.equip.weapon = { ...makeItem(5, 'magic', 0, 'weapon'), base: two, name: 'Big Axe' }; s.equip.offhand = null; s.stash = [{ ...off, name: 'Small Shield' }]; const t = D.town.places.find(x => x.id === 'home'); GQ.openPlace({ ...t, only: 'gear' }); }); await p.waitForTimeout(150);
  await p.evaluate(() => document.querySelector('#modal .sitem').click()); await p.waitForSelector('#modal [data-equip]'); t = await p.evaluate(() => document.getElementById('modal').innerText); ok(/Big Axe/.test(t) && /which is unequipped too/.test(t), 'it warns the axe comes off too'); await p.screenshot({ path: process.env.S + '/hands.png' });
  await p.evaluate(() => document.querySelector('#modal [data-equip]').click()); await p.waitForTimeout(150); t = await p.evaluate(() => document.body.innerText); ok(/Big Axe needs both hands, so it's come off and your main hand's empty\./.test(t), 'and says so afterwards'); await p.screenshot({ path: process.env.S + '/hands2.png' });
  // The Talents tab has a tab for each tree.
  await p.evaluate(async () => { const { D } = await import('./js/data.js'); GQ.openPlace(D.town.places.find(x => x.id === 'hall')); }); await p.evaluate(() => [...document.querySelectorAll('#modal button')].find(x => /^Talents/.test(x.innerText))?.click()); await p.waitForTimeout(150);
  t = await p.evaluate(() => { const b = [...document.querySelectorAll('.talents .tabs [data-pick]')], w = b.find(x => x.dataset.pick === 'warrior'); w?.click(); return [b.length, document.querySelector('.talents').innerText.includes('Warrior tree')]; }); ok(t[0] >= 2 && t[1], 'a tab for each talent tree'); await p.screenshot({ path: process.env.S + '/ttabs.png' });
  const a = await p.evaluate(async () => { const { an } = await import('./js/data.js'); return an('Escape Scroll') + ', ' + an('Mace'); }); ok(a === 'an Escape Scroll, a Mace', a);
  console.log('ERRORS', errs); await b.close();
})();
