const { chromium } = require('playwright');
const S = process.env.S;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1366, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(1000);
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(100);
  const out = await p.evaluate(async () => { const g = await import('./js/game.js'); const s = GQ.G.save;
    s.quests = { warren: 'done', captain: 'done', greyvein: 'done' }; for (const k of ['warren','briarwood','mine']) s.clears[k] = 1;
    s.totalXp = g.xpFor(30); s.unlocked = ['warrior','mage']; s.active = ['warrior','mage']; s.xp.warrior = g.xpFor(14); s.xp.mage = g.xpFor(8);
    GQ.G.stats = g.computeStats(s);
    GQ.openPlace({ id: 'hall', name: 'Training hall' });
    return { lvl: g.levelFor(s.totalXp), hp: GQ.G.stats.maxHp, gates: GQ.G.stats.abilities.filter(a => a.locked).map(a => a.gate).slice(0, 6) };
  });
  console.log(JSON.stringify(out));
  await p.waitForTimeout(300); await p.screenshot({ path: `${S}/hall100.png` });
  console.log('ERRORS', errs); await b.close();
})();
