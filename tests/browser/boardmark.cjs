const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(), errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  const fresh = async () => { await p.reload(); await p.waitForTimeout(800); await p.waitForSelector('#title [data-play], #title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(150); };
  await p.goto('http://localhost:8123/?unlockall'); await p.evaluate(() => localStorage.clear()); await fresh();
  const board = () => p.evaluate(async () => { const pl = (await import("/js/data.js")).D.town.places.find(x => x.id === 'board'); return GQ.G.town.marks.filter(m => Math.abs(m.y - pl.y) < 0.01 && Math.abs(m.x - (pl.x + pl.w / 2)) < 0.01).map(m => m.m); });
  // Warren done: the pilgrim quest is up -> '!'
  await p.evaluate(() => { const s = GQ.G.save; s.quests.warren = 'done'; s.clears.warren = 1; if (!s.unlocked.includes('warrior')) s.unlocked.push('warrior'); s.name = s.name || 'T'; s.readHelp = true; localStorage.setItem(Object.keys(localStorage).find(k => k.startsWith('gamerquest-slot')), JSON.stringify(s)); });
  await fresh();
  console.log('special up:', JSON.stringify(await board()), 'bounties untaken:', await p.evaluate(() => (GQ.G.save.bounties || []).filter(b => !b.taken).length));
  await p.evaluate(() => { const s = GQ.G.save; s.quests.pilgrim = 'done'; s.quests.captain = 'done'; localStorage.setItem(Object.keys(localStorage).find(k => k.startsWith('gamerquest-slot')), JSON.stringify(s)); });
  await fresh();
  console.log('only bounties:', JSON.stringify(await board()), 'bounties untaken:', await p.evaluate(() => (GQ.G.save.bounties || []).filter(b => !b.taken).length));
  console.log('ERRORS', errs); await b.close();
})();
