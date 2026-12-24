// The Guild Hall's three newer classes on a phone-sized screen: the teachers, and each class's bar, chips and effects in a run.
const { chromium } = require('playwright');
const S = process.env.SHOTS || process.env.S;
const ok = (n, c, x = '') => console.log(`${c ? 'ok' : 'FAIL'} ${n}${c ? '' : ' ' + JSON.stringify(x)}`);
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }); await p.evaluate(() => document.querySelector('#title [data-new]').click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 });
  await p.evaluate(() => { const s = GQ.G.save; s.quests = { warren: 'done' }; for (const d of ['warren', 'briarwood', 'mine', 'grove', 'underways', 'cinderdeep', 'bastion', 'fen', 'spire', 'frostfang']) s.clears[d] = 1;
    s.unlocked = ['warrior', 'mage', 'priest', 'rogue']; s.active = ['warrior']; s.gold = 200000; s.totalXp = 1e9; s.name = 'Tess'; s.seen = { ...(s.seen || {}), news_publican: 1, news_cartographer: 1, news_gooseherd: 1 }; s.upgrades = [...(s.upgrades || []), 'guildhall', 'tavern']; s.lifetime = { potions: 40, meals: 3, mapped: 200 }; s.goose = true;
    s.supplies = { steel: 500, honey: 100, stormglass: 500, lenses: 50, rime: 500, bread: 200, contraband: 200 }; s.buildings = [{ uid: 1, id: 'herbalist', x: 10, y: 4, prog: 0 }]; GQ.drawTown(); });
  await p.evaluate(() => { GQ.G.town.p = { x: 23, y: 2 }; GQ.drawTown(); }); await p.keyboard.press('ArrowUp'); await p.waitForTimeout(400);
  const pickTeacher = id => p.evaluate(async id => { const { D } = await import('./js/data.js'); document.querySelector(`[data-kind="${D.classes[id].kind}"]`)?.click(); document.querySelector(`[data-gpick="${id}"]`).click(); return { h: document.querySelector('.card.place.guild h3 + *, .card.place.guild')?.closest('.card').textContent, off: document.querySelector('[data-learn]')?.disabled }; }, id);
  const pub = await pickTeacher('publican'); ok('Hilde teaches the Publican, and wants you to eat first', /Hilde/.test(pub.h) && /3 so far/.test(pub.h) && pub.off, pub); await p.screenshot({ path: `${S}/hc_guild_pub.png` });
  await p.evaluate(() => { GQ.G.save.lifetime.meals = 12; });
  for (const id of ['publican', 'cartographer', 'gooseherd']) { const t = await pickTeacher(id); ok(`${id}: ready to learn`, t.off === false, t); if (id === 'gooseherd') await p.screenshot({ path: `${S}/hc_guild_goose.png` }); await p.evaluate(() => document.querySelector('[data-learn]').click()); await p.waitForTimeout(150); }
  ok('all three learned', await p.evaluate(() => ['publican', 'cartographer', 'gooseherd'].every(c => GQ.G.save.unlocked.includes(c)))); ok('and paid for', await p.evaluate(async () => { const { D } = await import('/js/data.js'); return GQ.G.save.gold === 200000 - ['publican', 'cartographer', 'gooseherd'].reduce((n, c) => n + D.buildings.townClasses[c].cost.gold, 0); }));
  await p.keyboard.press('Escape'); await p.waitForTimeout(900);
  const run = async (cls, bar, dun) => { await p.evaluate(({ cls, bar }) => { const s = GQ.G.save; s.active = [cls, 'mage', 'warrior']; for (const c of s.active) (s.xp ||= {})[c] = 1e9; s.qabilities = ['xmarks', 'lockin', 'restofthem']; s.bar = [...bar]; s.testTalents = false; }, { cls, bar });
    await p.evaluate(d => GQ.enterDungeon(d), dun); await p.waitForTimeout(1600); };
  // straight out, with no wipe to wait for (the handle's enterDungeon has none either)
  const home = () => p.evaluate(async () => { const g = await import('/js/game.js'), was = GQ.G.onEnd; GQ.G.run.monsters = []; GQ.G.onEnd = () => {}; g.endRun('escape'); GQ.G.onEnd = was; GQ.G.run = null; });
  // a clear bit of floor with a few goblins about
  const scene = list => p.evaluate(async list => { const g = await import('/js/game.js'), r = GQ.G.run; r.monsters = []; for (let y = r.p.y - 4; y <= r.p.y + 4; y++) for (let x = r.p.x - 4; x <= r.p.x + 6; x++) if (x > 0 && y > 0 && x < r.map.w - 1 && y < r.map.h - 1) r.map.t[y * r.map.w + x] = r.map.t[r.p.y * r.map.w + r.p.x];
    for (const [dx, dy, id] of list) { const def = g.foeFor(id || 'goblin', 20); r.monsters.push({ id: id || 'goblin', def, x: r.p.x + dx, y: r.p.y + dy, hp: def.hp, awake: true, stun: 0, cd: 0 }); } g.updateFov(); GQ.draw(); }, list);
  const use = (id, to) => p.evaluate(async ({ id, to }) => { const g = await import('/js/game.js'), r = GQ.G.run, a = GQ.G.stats.abilities.find(a => a.id === id); r.mana = 99; r.cds = {}; const t = to && (Array.isArray(to) ? to : r.monsters[to.i]); const did = g.useAbility(a, t); GQ.draw(); return did; }, { id, to });
  const chips = () => p.evaluate(() => [...document.querySelectorAll('#hud .status')].map(e => e.textContent).join(' | '));
  // the Cartographer
  await run('cartographer', ['herebe', 'survey', 'shortcut', 'knowground', 'xmarks'], 'briarwood');
  const c0 = await chips(); ok('how much of the floor you have seen', /Map \d+%/.test(c0), c0); await use('xmarks'); await p.waitForTimeout(900); await use('survey'); await p.waitForTimeout(700); await p.screenshot({ path: `${S}/hc_map1.png` });
  const c1 = await chips(); ok('Survey puts more of it on', +c1.match(/Map (\d+)%/)[1] > +c0.match(/Map (\d+)%/)[1], [c0, c1]); await scene([[4, 0], [3, 2]]); await use('herebe', { i: 0 }); await use('knowground'); await p.waitForTimeout(500);
  ok('Know the Ground has a chip', /Know the Ground \d/.test(await chips()), await chips()); await p.screenshot({ path: `${S}/hc_map2.png` });
  await p.evaluate(() => { GQ.G.run.monsters = []; GQ.G.run.cds = {}; GQ.G.run.mana = 50; GQ.draw(); }); await p.keyboard.press('Digit3'); await p.waitForTimeout(200); await p.screenshot({ path: `${S}/hc_map3.png` }); await p.keyboard.press('Escape'); await home();
  // the Publican
  await run('publican', ['rounds', 'stewpot', 'settleup', 'lastorders', 'lockin'], 'briarwood'); await scene([[1, 0], [0, 1], [3, 3]]); await use('stewpot');
  await p.evaluate(async () => { const g = await import('/js/game.js'), r = GQ.G.run; r.ward = 0; for (let i = 0; i < 3; i++) g.monsterAttack(r.monsters[0]); (r.tab ||= []).push({ n: 6, t: 5 }); GQ.draw(); }); await p.waitForTimeout(500);
  const c2 = await chips(); ok('the tab and the pot have chips', /Tab \d+/.test(c2) && /Stew Pot \d/.test(c2), c2); ok('and the tab shows on your Health bar', await p.evaluate(() => { const t = document.querySelector('.meter.hp i.tab'); return !!t && t.getBoundingClientRect().width > 2; })); await p.screenshot({ path: `${S}/hc_pub1.png` });
  await use('settleup'); ok('Settle Up clears it', !/Tab/.test(await chips()), await chips()); await use('lockin'); await use('lastorders'); await p.waitForTimeout(400); const c3 = await chips(); ok('Lock-in and Last Orders too', /Lock-in/.test(c3) && /Wobbly/.test(c3), c3); await p.screenshot({ path: `${S}/hc_pub2.png` }); await home();
  // the Goose Herder
  await run('gooseherd', ['honk', 'pinch', 'bread', 'throwgoose', 'restofthem'], 'briarwood'); await p.evaluate(async () => { const g = await import('/js/game.js'); GQ.G.run.monsters = []; g.wait(); GQ.draw(); }); await p.waitForTimeout(500); await p.screenshot({ path: `${S}/hc_goose1.png` });
  await scene([[1, 0], [2, 1], [3, -1], [-1, 2]]); await use('honk'); await p.waitForTimeout(700); await p.screenshot({ path: `${S}/hc_goose2.png` }); await use('restofthem'); await p.waitForTimeout(300); ok('The Rest of Them has a chip', /Geese \d/.test(await chips()), await chips());
  await p.evaluate(async () => { const g = await import('/js/game.js'), r = GQ.G.run, a = GQ.G.stats.abilities.find(a => a.id === 'throwgoose'); r.monsters[0].hp = 999; r.monsters[0].def.hp = 999; r.cds = {}; r.mana = 99; g.useAbility(a, r.monsters[0]); GQ.draw(); }); await p.waitForTimeout(90); await p.screenshot({ path: `${S}/hc_goose3.png` }); await home();
  console.log('ERRORS', errs); await b.close();
})();
