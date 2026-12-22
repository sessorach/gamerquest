// The results screen with a long haul: the way home stays on screen and can be pressed, even on a short window.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 640 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log(c ? 'ok' : 'FAIL', m); };
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForSelector('#title [data-new]');
  await p.evaluate(() => document.querySelector('#title [data-new]').click()); await p.waitForFunction(() => window.GQ?.G.save && GQ.G.town);
  for (const [w, h, n] of [[1280, 640, 30], [390, 700, 40], [1280, 900, 0]]) {
    await p.setViewportSize({ width: w, height: h });
    await p.evaluate(async n => { const { makeItem } = await import('./js/gear.js'), g = await import('./js/game.js'); GQ.enterDungeon('warren'); await new Promise(r => setTimeout(r, 900)); const r = GQ.G.run;
      for (let i = 0; i < n; i++) r.bag.push(makeItem(10, 'magic', 0)); r.questLog.push('Helped the Hired Porter done. Hand it in at the job board.', 'And another one.'); r.over = true; g.G.onEnd('victory'); }, n);
    await p.waitForSelector('#home', { timeout: 6000 }); await p.waitForTimeout(300);
    const m = await p.evaluate(() => { const q = document.getElementById('home').getBoundingClientRect(), e = document.querySelector('.endbody'); return { top: q.top, bottom: q.bottom, vh: innerHeight, scrolls: e.scrollHeight > e.clientHeight + 1, items: document.querySelectorAll('.found li').length }; });
    ok(m.top > 0 && m.bottom <= m.vh, `${w}x${h}, ${n} items: Back to town is on screen ${JSON.stringify(m)}`); ok(m.scrolls === n > 0 && m.items === n, n ? 'and the list scrolls' : 'and a short one needs no scrolling');
    if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/end${w}x${h}.png` });
    await p.click('#home', { timeout: 3000 }); await p.waitForFunction(() => GQ.G.town && document.getElementById('modal').hidden); ok(true, 'and it presses');
  }
  ok(!errs.length, 'no errors ' + errs); console.log(bad ? `${bad} FAIL` : 'all ok'); console.log('ERRORS', JSON.stringify(errs)); await b.close();
})();
