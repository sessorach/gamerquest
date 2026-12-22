const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1100, height: 750 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(1500);
  await p.evaluate(() => { const s = GQ.G.save; s.name = 'T'; s.quests.warren = 'active'; s.potions.escape = 1; });
  await p.evaluate(() => GQ.enterDungeonWipe ? 0 : 0);
  // enter via the real path: the dungeons place button
  await p.evaluate(() => GQ.openPlace({ id: 'dungeons', name: 'Dungeons' })); await p.waitForTimeout(200);
  const btn = await p.$('[data-enter]'); console.log('enter button', !!btn);
  await btn.click(); await p.waitForTimeout(350); await p.screenshot({ path: `${process.env.S}/w1-out.png` });
  await p.waitForTimeout(550); await p.screenshot({ path: `${process.env.S}/w2-in.png` });
  await p.waitForTimeout(900);
  console.log('in run', await p.evaluate(() => !!GQ.G.run), 'keys during wipe ok');
  await p.evaluate(() => { const r = GQ.G.run; r.monsters = []; }); 
  await p.keyboard.press('KeyT'); for (let i = 0; i < 8; i++) { await p.waitForTimeout(110); await p.screenshot({ path: `${process.env.S}/w3-c${i}.png` }); }
  await p.waitForTimeout(1200);
  console.log('summary', await p.evaluate(() => document.querySelector('#modal h2')?.textContent));
  await p.screenshot({ path: `${process.env.S}/w4-summary.png` });
  await p.click('#home'); await p.waitForTimeout(1200);
  console.log('town', await p.evaluate(() => !GQ.G.run && !!GQ.G.town));
  console.log('ERRORS', errs); await b.close();
})();
