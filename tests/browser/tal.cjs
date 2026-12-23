const { chromium } = require('playwright');
const S = process.env.S;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1366, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(1000);
  await p.waitForSelector('#title [data-play], #title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(100);
  const ev = (f, a) => p.evaluate(f, a);
  await ev(async () => { const g = await import('./js/game.js'); const s = GQ.G.save; s.unlocked = ['warrior','mage']; s.active = ['warrior','mage']; s.clears = { warren: 1, briarwood: 1 };
    s.totalXp = g.xpFor(12); s.xp.adventurer = g.xpFor(12); s.xp.warrior = g.xpFor(8); s.xp.mage = g.xpFor(5);
    const { D } = await import('./js/data.js'); GQ.openPlace(D.town.places.find(x => x.id === 'hall')); });
  await p.waitForTimeout(150);
  await p.click('[data-htab="talents"]').catch(e => console.log('no tab', e.message));
  await p.waitForTimeout(100);
  const pickWar = await p.$('[data-hsel="warrior"]') || await p.$('[data-pick="warrior"]');
  console.log('pick selector found', !!pickWar);
  if (pickWar) await pickWar.click();
  await p.waitForTimeout(100);
  console.log((await ev(() => document.getElementById('modal').innerText)).slice(0, 900));
  // add points: a tier-1 talent, a tier-3 one (warrior 8 >= 7), and try tier 4 (shut)
  for (const k of ['warrior:heavyblows', 'warrior:outnumbered', 'warrior:bloodprice']) { const btn = await p.$(`[data-tadd="${k}"]`); console.log(k, 'enabled', btn && await btn.isEnabled()); if (btn && await btn.isEnabled()) await btn.click(); await p.waitForTimeout(50); }
  console.log('talents', JSON.stringify(await ev(() => GQ.G.save.talents)), 'shut titles', JSON.stringify(await ev(() => [...document.querySelectorAll('.tier.shut')].map(t => t.title))));
  await p.screenshot({ path: `${S}/talents.png`, fullPage: true });
  console.log('ERRORS', errs);
  await b.close();
})();
