const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1100, height: 760 } }), errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(200);
  await p.evaluate(() => { const s = GQ.G.save; s.name = 'T'; s.quests.warren = 'done'; s.clears.warren = 1; s.unlocked.push('warrior'); s.active = ['warrior']; s.totalXp = 20; s.xp = { warrior: 0 }; GQ.enterDungeon('warren'); });
  await p.waitForTimeout(400);
  const bar = () => p.evaluate(() => [...document.querySelectorAll('#bar [data-ab]')].map(b => b.querySelector('b').innerText + (b.innerText.includes('Lv') ? '*' : '')).join(', '));
  console.log('before:', await bar());
  // Level up a lot mid-run via XP
  await p.evaluate(async () => { const s = GQ.G.save; s.totalXp = 900; s.xp.warrior = 400; const g = await import('/js/game.js'); GQ.G.stats = g.computeStats(s); });
  await p.evaluate(() => document.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', bubbles: true }))); await p.waitForTimeout(600);
  console.log('after: ', await bar());
  // Auto with loot: count items, hold F
  const items = () => p.evaluate(() => GQ.G.run.items.length);
  const i0 = await items();
  await p.keyboard.down('KeyF'); await p.waitForTimeout(14000); await p.keyboard.up('KeyF');
  console.log('items on floor', i0, '->', await items(), 'left seen:', await p.evaluate(() => GQ.G.run.items.filter(o => GQ.G.run.seen[o.y * GQ.G.run.map.w + o.x]).length), 'over:', await p.evaluate(() => GQ.G.run.over));
  console.log('ERRORS', errs); await b.close();
})();
