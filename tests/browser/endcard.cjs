// The results screen with a long haul: the way home stays on screen and can be pressed, even on a short window.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 640 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log(c ? 'ok' : 'FAIL', m); };
  await p.goto('http://localhost:8123/'); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('gamerquest-settings', JSON.stringify({ auto: 'idle', repeat: 'off' })); }); await p.reload(); await p.waitForSelector('#title [data-new]');
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]').click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForFunction(() => window.GQ?.G.save && GQ.G.town);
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
  // The Signal bell with Repeat off: a clear on Idle offers to turn it on, and nothing on the card moves when you do.
  const idleEnd = (up, kind = 'victory') => p.evaluate(async ([up, kind]) => { const g = await import('./js/game.js'); GQ.G.save.upgrades = up; GQ.enterDungeon('warren'); await new Promise(r => setTimeout(r, 900));
    document.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyF', key: 'f' })); GQ.G.run.over = true; g.G.onEnd(kind); }, [up, kind]);
  const back = async () => { await p.click('#home'); await p.waitForFunction(() => GQ.G.town && document.getElementById('modal').hidden); };
  await idleEnd(['auto', 'idle']); await p.waitForSelector('#home'); ok(!await p.$('#repeaton'), 'no Signal bell, no offer'); await back();
  await idleEnd(['auto', 'idle', 'repeat'], 'death'); await p.waitForSelector('#home'); ok(!await p.$('#repeaton'), 'nor on the death screen'); await back();
  await idleEnd(['auto', 'idle', 'repeat']); await p.waitForSelector('#repeaton'); await p.waitForTimeout(300); if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/repeathint.png` });
  const top = () => p.evaluate(() => ['home', 'repeaton'].map(id => Math.round(document.getElementById(id).getBoundingClientRect().top)).join()), t0 = await top(); await p.click('#repeaton'); await p.waitForTimeout(100);
  ok(await p.evaluate(() => JSON.parse(localStorage.getItem('gamerquest-settings')).repeat) === 'on' && /next Idle run keeps going/.test(await p.innerText('#rpthint')), 'one press turns Repeat on, and says what it does'); ok(await top() === t0, `and nothing moves: ${t0} then ${await top()}`); await back();
  ok(!errs.length, 'no errors ' + errs); console.log(bad ? `${bad} FAIL` : 'all ok'); console.log('ERRORS', JSON.stringify(errs)); await b.close();
})();
