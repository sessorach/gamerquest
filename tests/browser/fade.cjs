const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1000, height: 700 } }), errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(100);
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {});
  await p.waitForTimeout(250); await p.screenshot({ path: process.env.S + '/fade1.png' });
  await p.waitForTimeout(250); await p.screenshot({ path: process.env.S + '/fade2.png' });
  await p.waitForTimeout(700);
  console.log('fading after 1.2s:', await p.evaluate(() => GQ.G.town.fading));
  // Auto: explore a small Warren floor fully, then it should end on the stairs
  await p.evaluate(() => { const s = GQ.G.save; s.name = 'T'; s.quests.warren = 'active'; GQ.enterDungeon('warren'); const r = GQ.G.run; r.monsters = []; r.hp = 999; });
  await p.waitForTimeout(200);
  await p.keyboard.down('f'); 
  for (let i = 0; i < 40; i++) { await p.waitForTimeout(500); const done = await p.evaluate(() => { const r = GQ.G.run; return r.stairs && r.p.x === r.stairs.x && r.p.y === r.stairs.y; }); if (done) break; }
  await p.waitForTimeout(400); await p.keyboard.up('f');
  console.log('auto', JSON.stringify(await p.evaluate(() => { const r = GQ.G.run; return { onStairs: r.p.x === r.stairs.x && r.p.y === r.stairs.y, items: r.items.length, last: r.log.slice(-2).map(l => l.msg) }; })));
  await p.keyboard.press('KeyB'); await p.waitForTimeout(200);
  console.log('bag headings', await p.evaluate(() => [...document.querySelectorAll('.card.bag h3')].map(h => h.textContent.trim().slice(0, 18)).join(' | ')));
  await p.click('.dslot[data-bsel="slot:weapon"]').catch(() => {}); await p.waitForTimeout(100);
  console.log('detail', await p.evaluate(() => document.querySelector('.hdetail')?.textContent.replace(/\s+/g, ' ').slice(0, 90)));
  console.log('ERRORS', errs); await b.close();
})();
