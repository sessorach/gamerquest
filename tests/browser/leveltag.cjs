const { chromium } = require('playwright');
const S = process.env.S;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1366, height: 860 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(1000);
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(100);
  const out = await p.evaluate(async () => { const g = await import('./js/game.js'); const { D } = await import('./js/data.js'); const s = GQ.G.save;
    s.quests = { warren: 'done', captain: 'done', greyvein: 'done' }; for (const k of ['warren','briarwood','mine','grove']) s.clears[k] = 1;
    s.totalXp = g.xpFor(13);
    // the gap itself: a level-15 goblin against a level-13 you, and against a level-20 you
    const a = g.foeAt('goblin', 15); s.totalXp = g.xpFor(20); const c = g.foeAt('goblin', 15); s.totalXp = g.xpFor(13); const base = g.monsterAt('goblin', 15);
    GQ.openPlace({ id: 'dungeons', name: 'The road out' });
    return { base: [base.hp, base.damage], above: [a.hp, a.damage], below: [c.hp, c.damage],
      tags: [...document.querySelectorAll('.dungeon')].slice(0, 6).map(e => e.querySelector('p.muted')?.textContent) };
  });
  console.log(JSON.stringify(out, null, 1));
  await p.waitForTimeout(300); await p.screenshot({ path: `${S}/leveltag.png` });
  console.log('ERRORS', errs); await b.close();
})();
