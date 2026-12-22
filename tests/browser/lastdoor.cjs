// Clearing the last dungeon: its own results card (once), the town's heard about it, and "Next:" says what's left. SHOTS=<dir> saves pictures.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 860 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log(c ? 'ok' : 'FAIL', m); };
  const shot = n => process.env.SHOTS && p.screenshot({ path: `${process.env.SHOTS}/${n}.png` });
  await p.goto('http://localhost:8123/'); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('gamerquest-settings', JSON.stringify({ auto: 'idle', repeat: 'on' })); }); await p.reload(); await p.waitForSelector('#title [data-new]');
  await p.evaluate(() => document.querySelector('#title [data-new]').click()); await p.waitForFunction(() => window.GQ?.G.save && GQ.G.town);
  const setUp = () => p.evaluate(async () => { const { D } = await import('./js/data.js'), g = await import('./js/game.js'), s = GQ.G.save, ks = Object.keys(D.dungeons); s.name = 'T'; s.quests = { warren: 'done', workshop: 'done', jobboard: 'done', pilgrim: 'done', captain: 'done', scholar: 'done' }; s.clears = Object.fromEntries(ks.slice(0, -1).map(k => [k, 2]));
    s.upgrades = ['workshop', 'jobboard', 'map', 'forge', 'auto', 'idle', 'repeat', ...ks.map(k => D.dungeons[k].way).filter(Boolean)]; s.unlocked = ['warrior', 'mage', 'priest']; s.active = ['priest', 'warrior', 'mage']; s.xp = { ...s.xp, warrior: 9e6, priest: 5e6, mage: 10 }; s.totalXp = g.xpFor(100); s.trips = 408; s.clock = 7037; s.slain = { goblin: 61000, rat: 234 }; s.lifetime = { potions: 1138 }; GQ.showTown(); });
  const clear = () => p.evaluate(async () => { const g = await import('./js/game.js'); GQ.enterDungeon('gate'); const r = GQ.G.run; r.floor = r.dungeon.floors.length - 1; r.kills = 10; g.endRun('victory'); });
  const card = async () => { await p.waitForFunction(() => document.querySelector('#modal .card.end') && !document.getElementById('modal').hidden, null, { timeout: 9000 }); await p.waitForTimeout(150); return p.evaluate(() => document.querySelector('#modal .card.end').innerText); };
  await setUp(); await clear(); let t = await card(); await shot('lastdoor');
  ok(/You cleared the Hollow Gate/.test(t), 'its own title'); ok(/409 runs, [\d,]+ floors, 61,234 monsters and 1,138 potions/.test(t), (t.match(/It took.*/) || [t.slice(0, 160)])[0]);
  ok(!await p.evaluate(() => !!document.getElementById('rptnote')), 'Repeat waits for you, this once');
  await p.click('#home'); await p.waitForTimeout(900);
  const bar = () => p.evaluate(() => document.getElementById('bar').innerText); t = await bar(); ok(/Next:.*the Priest's last talent\. It starts with the Chapel from Tobin \(under In town\)|Next:.*the Warrior's last talent\. It starts with the Barracks from Tobin \(under In town\)/.test(t), (t.match(/Next:[^·]*/) || [''])[0]);
  const line = () => p.evaluate(async () => { const { D } = await import('./js/data.js'), T = await import('./js/town.js'), f = D.town.folk.find(f => f.name === 'Miller'); return [0, 1, 2, 3, 4, 5].map(() => T.nextLine(GQ.G.town, f, GQ.G.save)); });
  const l = await line(); ok(/nothing under the mill/.test(l[0]) && !/nothing under the mill/.test(l[1]), `the Miller's heard: ${l[0]}`); ok(l.slice(1).some(x => /nothing under the mill/.test(x)), 'and it comes round again among his other lines');
  await clear(); t = await card(); ok(!/You cleared the Hollow Gate/.test(t) && /Dungeon cleared/.test(t), 'the second time is like any other');
  ok(!errs.length, 'no errors ' + errs); console.log(bad ? `${bad} FAIL` : 'all ok'); console.log('ERRORS', JSON.stringify(errs)); await b.close();
})();
