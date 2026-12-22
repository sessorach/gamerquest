const { chromium } = require('playwright');
const S = process.env.S;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1366, height: 860 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(1000);
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(100);
  const ev = (f, a) => p.evaluate(f, a);
  const k = c => p.evaluate(c => document.dispatchEvent(new KeyboardEvent('keydown', { code: c, bubbles: true })), c);
  for (const fl of [0, 2, 3]) {
    await ev(async fl => { const g = await import('./js/game.js'); const s = GQ.G.save; s.quests = { warren: 'done', captain: 'done' }; s.clears = { warren: 1, briarwood: 1 };
      g.startRun('mine'); const r = GQ.G.run; GQ.G.onEnd = () => {}; for (let i = 0; i < fl; i++) { r.p = { ...r.stairs }; g.interact(); }
      r.monsters = []; r.seen.fill(1); }, fl);
    await k('Space'); await p.waitForTimeout(400);
    console.log('floor', fl + 1, JSON.stringify(await ev(() => ({ cave: !!GQ.G.run.map.cave, style: GQ.G.run.map.style, stal: (GQ.G.run.map.stal || []).length }))));
    await p.screenshot({ path: `${S}/cave-${fl + 1}.png` });
  }
  // save/resume keeps stalagmites
  const r2 = await ev(async () => { const g = await import('./js/game.js'); const snap = JSON.parse(JSON.stringify(g.runSnapshot())); g.resumeRun(snap); return (GQ.G.run.map.stal || []).length; });
  console.log('after resume stal', r2);
  console.log('ERRORS', errs); await b.close();
})();
