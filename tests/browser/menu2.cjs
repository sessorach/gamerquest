const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1300, height: 850 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(800);
  await p.evaluate(async () => { const g = await import('./js/game.js'); const s = GQ.G.save; s.name = 'T';
    s.quests = { warren: 'done' }; s.clears = { warren: 1, briarwood: 1 }; s.unlocked = ['warrior', 'mage']; s.active = ['warrior', 'mage'];
    for (const c of s.active) s.xp[c] = g.xpFor(6); s.totalXp = g.xpFor(8); s.autoAbilities = ["missile", "payback"]; GQ.enterDungeon('briarwood'); });
  await p.waitForTimeout(500);
  await p.screenshot({ path: `${process.env.S}/m2-bar.png`, clip: { x: 0, y: 600, width: 1300, height: 250 } });
  await p.click('#tosettings'); await p.waitForTimeout(150); await p.screenshot({ path: `${process.env.S}/m2-menu.png` });
  await p.click('#openautoabs'); await p.waitForTimeout(150);
  await p.click('[data-abdown="missile"]'); await p.waitForTimeout(100);
  console.log('order', await p.evaluate(() => JSON.stringify(GQ.G.save.autoAbilities)));
  await p.screenshot({ path: `${process.env.S}/m2-abs.png` });
  console.log('ERRORS', errs); await b.close();
})();
