const { chromium } = require('playwright');
const S = process.env.S;
(async () => {
  const b = await chromium.launch(), errs = [];
  for (const [w, h, name] of [[390, 760, 'm'], [1300, 850, 'd']]) {
    const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', e => errs.push(String(e)));
    await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(700);
    await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(200);
    await p.evaluate(() => { const s = GQ.G.save; s.name = 'T'; s.clears.warren = 1; s.clears.briarwood = 1; s.totalXp = 900;
      s.active = ['warrior', 'mage']; s.xp.warrior = 300; s.xp.mage = 120; GQ.enterDungeon('briarwood'); });
    await p.waitForTimeout(300);
    const before = await p.evaluate(() => [...document.querySelectorAll('.xpbars i')].map(i => i.style.width));
    const hb = await p.evaluate(() => ['.meter.hp', '.xpbars'].map(q => { const r = document.querySelector(q).getBoundingClientRect(); return `${q} ${Math.round(r.left)},${Math.round(r.top)} ${Math.round(r.width)}x${Math.round(r.height)}`; }));
    await p.screenshot({ path: `${S}/xp-${name}.png` });
    // kill something via a cheat: add XP through a monster death if one is around; else add directly
    await p.evaluate(() => { GQ.G.save.xp.warrior += 30; GQ.G.save.totalXp += 30; GQ.draw?.(); });
    await p.keyboard.press('Space'); await p.waitForTimeout(150);
    const after = await p.evaluate(() => [...document.querySelectorAll('.xpbars i')].map(i => i.style.width));
    console.log(name, hb, before, after);
    await p.keyboard.press('KeyB'); await p.waitForTimeout(300);
    console.log(await p.evaluate(() => document.querySelector('.xprows')?.innerText));
    await p.screenshot({ path: `${S}/xpbag-${name}.png` });
    await p.close();
  }
  console.log('ERRORS', errs); await b.close();
})();
