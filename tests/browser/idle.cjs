const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1300, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(800);
  await p.evaluate(async () => { const g = await import('./js/game.js'); const s = GQ.G.save; s.name = 'T';
    s.quests = { warren: 'active' }; s.unlocked = ['warrior']; s.active = ['warrior']; s.xp.warrior = g.xpFor(8); s.totalXp = g.xpFor(10); s.potions = { health: 3 }; });
  await p.click('#tosettings'); await p.click('[data-setting="auto"][data-value="idle"]'); await p.screenshot({ path: `${process.env.S}/idle_menu.png` }); await p.click('#closesettings');
  await p.evaluate(() => GQ.enterDungeon('warren')); await p.waitForTimeout(500);
  await p.keyboard.down('KeyF'); await p.keyboard.up('KeyF');
  const t0 = Date.now(); let state;
  for (let i = 0; i < 240; i++) { await p.waitForTimeout(1000);
    state = await p.evaluate(() => ({ run: !!GQ.G.run, over: GQ.G.run?.over, floor: GQ.G.run?.floor, hp: GQ.G.run?.hp, btn: document.querySelector('#bar [data-auto]')?.className, end: document.querySelector('#modal:not([hidden])')?.innerText?.slice(0, 120) }));
    if (!state.run || state.over || state.end) break; }
  console.log('after', Math.round((Date.now() - t0) / 1000), 's', JSON.stringify(state));
  console.log('log', await p.evaluate(() => (GQ.G.run?.log || []).slice(-6).map(l => l.msg)));
  await p.screenshot({ path: `${process.env.S}/idle_end.png` });
  console.log('ERRORS', errs); await b.close();
})();
