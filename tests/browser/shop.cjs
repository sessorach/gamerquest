const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 950 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(800);
  await p.evaluate(() => { const s = GQ.G.save; s.gold = 1000; s.clears = { warren: 1 }; });
  await p.evaluate(() => GQ.openPlace({ id: 'market', name: 'Market' })); await p.waitForTimeout(300); await p.click('[data-mktab="smith"]'); await p.waitForTimeout(100);
  const info = () => p.evaluate(() => ({ gold: GQ.G.save.gold, stash: GQ.G.save.stash.map(i => i.slot + ':' + i.rarity).join(' '), head: document.querySelector('.market h3:nth-of-type(2), .gamble')?.previousElementSibling?.previousElementSibling?.textContent,
    btns: [...document.querySelectorAll('[data-gamble]')].map(b => b.textContent).join(','), last: document.querySelector('.market .gear')?.textContent?.slice(0, 60), note: document.querySelector('.note')?.textContent }));
  console.log(JSON.stringify(await info()));
  for (const sl of ['weapon', 'ring', 'boots']) { await p.click(`[data-gamble="${sl}"]`); await p.waitForTimeout(150); console.log(JSON.stringify(await info())); }
  await p.screenshot({ path: `${process.env.S}/shop.png` });
  // Odds over many tries, straight from the module.
  console.log('odds', await p.evaluate(async () => { const sm = await import('./js/smith.js'); const s = GQ.G.save; s.gold = 1e9; const n = {};
    for (let i = 0; i < 2000; i++) { sm.gamble(s, 'chest'); const it = s.stash.pop(); n[it.rarity] = (n[it.rarity] || 0) + 1; } return JSON.stringify(n); }));
  await p.evaluate(() => { GQ.G.save.gold = 10; GQ.openPlace({ id: 'market', name: 'Market' }); }); await p.waitForTimeout(150);
  console.log('poor: disabled', await p.evaluate(() => [...document.querySelectorAll('[data-gamble]')].every(b => b.disabled)));
  console.log('ERRORS', errs); await b.close();
})();
