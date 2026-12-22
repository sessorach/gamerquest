// "New:" banners when a part of town opens, and the "Next:" goal in the town hint.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1100, height: 800 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('ok', m); };
  await p.goto('http://localhost:8123/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
  await p.waitForSelector('#title [data-play], #title [data-new]', { timeout: 15000 }).catch(() => {}); await p.evaluate(() => document.querySelector('#title [data-play], #title [data-new]')?.click()); await p.waitForFunction(() => window.GQ?.G.save, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(600);
  ok((await p.textContent('#bar')).includes('Next: the Guard Captain'), 'fresh save points at the Guard Captain');
  await p.evaluate(() => { const s = GQ.G.save; s.quests = { ...s.quests, [Object.keys(s.quests || {})[0] || 'x']: 'done' }; });
  await p.evaluate(async () => { const { D } = await import('./js/data.js'); const s = GQ.G.save; s.quests[D.town.gate.opens] = 'done'; s.clears = { warren: 1 }; GQ.showTown(); });
  ok((await p.textContent('#bar')).includes('Next: Tobin has a job for you in town. Then clear The Briarwood'), 'then the next dungeon: ' + (await p.textContent('#bar')).slice(0, 80));
  await p.evaluate(() => { const s = GQ.G.save; s.upgrades = [...(s.upgrades || []), 'board', 'rod']; GQ.showTown(); }); await p.waitForTimeout(300);
  ok((await p.textContent('#banner')).includes('New: Job board'), 'job board banner');
  await p.waitForTimeout(5000);
  ok((await p.textContent('#banner')).includes('New: Fishing'), 'fishing banner waits its turn');
  await p.evaluate(() => GQ.showTown()); await p.waitForTimeout(200);
  ok(await p.evaluate(() => GQ.G.save.seen.news_board && GQ.G.save.seen.news_rod), 'seen once only');
  ok(!errs.length, 'no errors ' + errs.join('; '));
  console.log(bad ? bad + ' FAIL' : 'all ok'); console.log('ERRORS', errs); await b.close();
})();
