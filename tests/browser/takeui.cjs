const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-play], #title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(600);
  const r = await p.evaluate(async () => { const s = GQ.G.save; s.clears = { warren: 1 }; s.quests = { warren: 'done', workshop: 'done' }; s.upgrades = ['workshop']; s.supplies = { scrap: 30 };
    const bm = await import('./js/buildings.js'); bm.build(s, 'dummy', 5, 22); bm.build(s, 'dummy', 9, 22); GQ.showTown(); return s.supplies.scrap; });
  await p.keyboard.press('KeyB'); await p.waitForTimeout(300);
  await p.evaluate(() => { const b = GQ.G.save.buildings[0]; GQ.G.town.build.pick = b.uid; GQ.drawTown ? GQ.drawTown() : null; });
  await p.waitForTimeout(200);
  let btn = await p.$('[data-blddown]');
  if (!btn) { await p.evaluate(() => document.querySelector('[data-bldexit]') && null); }
  const label = btn ? await btn.innerText() : 'NO BUTTON';
  await p.screenshot({ path: process.env.S + '/td.png' });
  if (btn) await btn.click(); await p.waitForTimeout(300);
  const after = await p.evaluate(() => ({ n: GQ.G.save.buildings.length, scrap: GQ.G.save.supplies.scrap, log: document.getElementById('log').innerText }));
  console.log(JSON.stringify({ before: r, label, after })); console.log('ERRORS', errs); await b.close();
})();
