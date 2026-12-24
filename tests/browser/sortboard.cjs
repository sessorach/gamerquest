// The Tactics board's "Would hit" condition, and Sort it for me using it on area attacks.
const { chromium } = require('playwright');
const ok = (n, c, x = '') => console.log(`${c ? 'ok' : 'FAIL'} ${n}${c ? '' : ' ' + JSON.stringify(x)}`);
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 420, height: 860 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }); await p.evaluate(() => document.querySelector('#title [data-new]').click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 });
  await p.evaluate(async () => { const g = await import('./js/game.js'), { D } = await import('./js/data.js'), s = GQ.G.save; s.name = 'T'; s.quests = { warren: 'done' }; s.clears = { warren: 1, briarwood: 1, mine: 1 }; s.unlocked = ['pyromancer', 'priest']; s.active = ['pyromancer', 'priest'];
    for (const c of s.active) s.xp[c] = g.xpFor(30); s.totalXp = g.xpFor(30); s.bar = ['firebolt', 'fireball', 'mend']; s.autoSeen = Object.values(D.classes).flatMap(c => c.abilities.map(a => a.id)); s.autoAbilities = ['firebolt', 'fireball', 'mend']; });
  await p.click('#tosettings'); await p.click('[data-setting="autoAb"][data-value="on"]'); await p.click('#openautoabs');
  await p.click('[data-abwhen="firebolt"]'); ok("no Would hit on an attack that only hits one", !(await p.$('select[data-cond="firebolt"][data-key="hits"]')));
  const sort = () => p.$eval('[data-absort]', b => b.disabled); ok('there is something to sort', !(await sort()));
  await p.click('[data-absort]'); const s1 = await p.evaluate(() => [GQ.G.save.autoAbilities, GQ.G.save.autoConds]);
  ok('the heal, then the area attack, then the other one', s1[0].join() === 'mend,fireball,firebolt', s1); ok('and Fireball waits for two', s1[1]?.fireball?.hits === 2, s1); ok('sorted now', await sort());
  if (!(await p.$('select[data-cond="fireball"][data-key="hits"]'))) await p.click('[data-abwhen="fireball"]');
  ok('it says so on the page', (await p.$eval('select[data-cond="fireball"][data-key="hits"]', e => e.value)) === '2' && /Would hit 2\+, or a boss/.test(await p.textContent('[data-abwhen="fireball"]')), await p.textContent('[data-abwhen="fireball"]'));
  await p.selectOption('select[data-cond="fireball"][data-key="hits"]', '3'); ok('you can change it', (await p.evaluate(() => GQ.G.save.autoConds.fireball.hits)) === 3); ok('and it stays sorted', await sort());
  ok('nothing runs off the side', await p.evaluate(() => { const m = document.querySelector('#settings, #modal, .panel') || document.body; return document.documentElement.scrollWidth <= innerWidth + 1; }));
  await p.screenshot({ path: `${process.env.S}/sortboard.png` });
  console.log('ERRORS', errs); await b.close();
})();
