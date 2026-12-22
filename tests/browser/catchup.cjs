// A new class starts at level 1, however far along you are. The training hall says how fast it catches up, and only while it's well behind.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 860 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log(c ? 'ok' : 'FAIL', m); };
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForSelector('#title [data-new]', { timeout: 15000 });
  await p.evaluate(() => document.querySelector('#title [data-new]').click()); await p.waitForFunction(() => window.GQ?.G.save && GQ.G.town, null, { timeout: 15000 });
  const card = (id, xp) => p.evaluate(async ([id, xp]) => { const g = await import('./js/game.js'), { D } = await import('./js/data.js'), s = GQ.G.save; s.quests.warren = 'done'; s.clears = { warren: 1, briarwood: 1, mine: 1, grove: 1 }; s.unlocked = ['warrior', 'mage', 'priest', 'druid']; s.active = ['warrior', 'mage', 'priest'];
    s.totalXp = g.xpFor(45); for (const c of s.active) s.xp[c] = g.classXpFor(c, 42); s.xp.druid = xp; GQ.openPlace(D.town.places.find(x => x.id === 'hall')); document.querySelector(`.hcls[data-pick=${id}]`).click(); return document.querySelector('.cls').innerText; }, [id, xp]);
  const t = await card('druid', 0), m = /The XP it takes your Warrior to go up one level would take the Druid to level (\d+)/.exec(t); ok(m && +m[1] > 10 && +m[1] < 42, m?.[0] || t.slice(0, 120));
  // And it's true: give the Druid exactly that much.
  const real = await p.evaluate(async () => { const g = await import('./js/game.js'), s = GQ.G.save; s.xp.druid = g.classXpFor('warrior', 43) - g.classXpFor('warrior', 42); return g.classLevel(s, 'druid'); }); ok(m && real === +m[1], `it would: level ${real}`);
  ok(!/catch up/.test(await card('warrior', 0)) && !/catch up/.test(await card('adventurer', 0)), 'nothing on the classes you use');
  const near = await p.evaluate(async () => (await import('./js/game.js')).classXpFor('druid', 36)); ok(!/catch up/.test(await card('druid', near)), 'nor once it\'s nearly there');
  ok(!errs.length, 'no errors ' + errs); console.log(bad ? `${bad} FAIL` : 'all ok'); console.log('ERRORS', JSON.stringify(errs)); await b.close();
})();
