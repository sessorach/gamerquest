const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), errs = [];
  for (const [w, h, name] of [[390, 760, 'm'], [900, 800, 't'], [1300, 850, 'd']]) {
    const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', e => errs.push(String(e)));
    await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(700);
    await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(200);
    await p.evaluate(async () => { const gear = await import('/js/gear.js'); const s = GQ.G.save; s.name = 'T'; s.clears.warren = 1; s.totalXp = 600; GQ.enterDungeon('briarwood');
      for (let i = 0; i < 9; i++) GQ.G.run.bag.push(gear.makeItem(4, 'magic', 0)); });
    await p.waitForTimeout(200); await p.keyboard.press('KeyB'); await p.waitForTimeout(300);
    await p.screenshot({ path: `${process.env.S}/bag-${name}.png`, fullPage: false });
    console.log(name, await p.evaluate(() => [...document.querySelectorAll('.card.bag h3')].map(h => `${h.textContent.trim().slice(0, 20)}@${Math.round(h.getBoundingClientRect().top)}`).join(' | ')));
    await p.close();
  }
  console.log('ERRORS', errs); await b.close();
})();
