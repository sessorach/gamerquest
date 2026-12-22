// On a run, the Health, Mana and XP bars sit centred over the ability bar, and statuses don't move them.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1000 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log(c ? 'ok' : 'FAIL', m); };
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(900);
  await p.waitForSelector('#title [data-play], #title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(400);
  await p.evaluate(() => { const s = GQ.G.save; s.quests = { warren: 'done' }; s.clears = { warren: 1 }; s.name = 'T'; GQ.enterDungeon('warren'); GQ.G.onEnd = () => {}; });
  await p.waitForTimeout(1800);
  const mid = () => p.evaluate(() => { const a = document.querySelector('.meter.hp').getBoundingClientRect(), z = document.querySelector('.xpbars').getBoundingClientRect(); return (a.left + z.right) / 2; });
  const redraw = async () => { await p.keyboard.press('n'); await p.waitForTimeout(250); };
  for (const w of [1920, 1366, 1000]) {
    await p.setViewportSize({ width: w, height: 900 }); await redraw();
    const abs = await p.evaluate(() => { const r = [...document.querySelectorAll('#bar button')].map(x => x.getBoundingClientRect()); return (Math.min(...r.map(x => x.left)) + Math.max(...r.map(x => x.right))) / 2; });
    const m = await mid(); ok(Math.abs(m - abs) < 3, `${w} wide: bars at ${m}, abilities at ${abs}`);
    await p.evaluate(() => { const r = GQ.G.run; r.ward = 12; r.regen = { turns: 9, amt: 1 }; r.brace = { turns: 9 }; }); await redraw();
    ok(await mid() === m, 'Guard and statuses leave them put');
    await p.screenshot({ path: `${process.env.S}/hud${w}.png`, clip: { x: 0, y: 700, width: w, height: 200 } });
    await p.evaluate(() => { const r = GQ.G.run; r.ward = 0; r.regen = null; r.brace = null; });
  }
  await p.setViewportSize({ width: 390, height: 800 }); await redraw();
  ok(await p.evaluate(() => document.querySelector('#hud').scrollWidth <= innerWidth), 'fits a phone');
  await p.screenshot({ path: `${process.env.S}/hud390.png` });
  ok(!errs.length, 'no errors ' + errs.join('; ')); console.log('ERRORS', errs); await b.close();
})();
