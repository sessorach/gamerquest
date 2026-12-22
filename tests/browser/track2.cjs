const { chromium } = require('playwright'); const S = process.env.S;
(async () => {
  const b = await chromium.launch(), errs = [];
  const p = await b.newPage({ viewport: { width: 1300, height: 850 } }); p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(700);
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(1200);
  await p.evaluate(() => { const s = GQ.G.save; s.name = 'T'; s.clears.warren = 1; GQ.enterDungeon('briarwood'); });
  await p.waitForTimeout(300);
  console.log('start:', await p.evaluate(() => document.getElementById('track').innerText));
  await p.evaluate(() => { const r = GQ.G.run, o = r.objective; o.done = true; o.npc ||= { name: 'Lost traveller' }; GQ.G.save.quests.x = 'active'; });
  await p.keyboard.press('Space'); await p.waitForTimeout(300);
  console.log('done:', await p.evaluate(() => document.getElementById('track').innerHTML));
  await p.screenshot({ path: `${S}/track2.png`, clip: { x: 0, y: 0, width: 400, height: 250 } });
  console.log('ERRORS', errs); await b.close();
})();
