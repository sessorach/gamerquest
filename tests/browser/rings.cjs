const { chromium } = require('playwright'); const S = process.env.S;
(async () => {
  const b = await chromium.launch(), errs = [];
  for (const [w, h, name] of [[390, 900, 'm'], [1400, 900, 'd']]) {
    const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', e => errs.push(String(e)));
    await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(700);
    await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(200);
    await p.evaluate(async () => { const gear = await import('/js/gear.js'); const s = GQ.G.save; s.name = 'T'; s.clears.warren = 1; GQ.enterDungeon('briarwood');
      for (let i = 0; i < 3; i++) GQ.G.run.bag.push(gear.makeItem(4, 'magic', 0, 'ring'));
      for (let i = 0; i < 6; i++) GQ.G.run.bag.push(gear.makeItem(4, 'magic', 0)); });
    await p.waitForTimeout(200); await p.keyboard.press('KeyB'); await p.waitForTimeout(300);
    await p.screenshot({ path: `${S}/r0-${name}.png` });
    await p.click('.sitem >> nth=0'); await p.waitForTimeout(300);
    console.log(name, 'btns', await p.evaluate(() => [...document.querySelectorAll('.hdetail button')].map(b => b.textContent).join(' | ')),
      await p.evaluate(() => document.querySelector('.hdetail .cmp')?.textContent));
    await p.click('.hdetail button >> nth=1'); await p.waitForTimeout(200);
    await p.click('.sitem >> nth=0'); await p.waitForTimeout(200);
    await p.click('.hdetail button >> nth=0'); await p.waitForTimeout(200);
    await p.click('.sitem >> nth=0'); await p.waitForTimeout(300);
    console.log(name, 'equip', await p.evaluate(() => Object.keys(GQ.G.save.equip).join(',')), await p.evaluate(() => [...document.querySelectorAll('.hdetail .vs p')].map(x => x.textContent).join(' / ')));
    await p.evaluate(() => document.querySelector('.card.bag')?.scrollIntoView()); 
    await p.screenshot({ path: `${S}/r1-${name}.png`, fullPage: name === 'm' });
    await p.close();
  }
  console.log('ERRORS', errs); await b.close();
})();
